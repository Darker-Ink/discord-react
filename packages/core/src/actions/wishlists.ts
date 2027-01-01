import { Routes, type WishlistVisibility } from '@core/constants';
import { moveItem, toLoaded } from '@core/lib';
import { findProfile } from '@core/profiles';
import type { Profile, ProfileReadState, Wishlist, WishlistItem } from '@core/types';
import { getWishlistId, getWishlistSettings, isWishlistUnseen } from '@core/wishlists';
import type { ActionContext } from './context';
import { createLoader } from './createLoader';
import type { createUserActions } from './users';

/** Discord wants to know where a wishlist is shown. This is the only place it has. */
const SOURCE = 'user_profile';

/** What people would like to have from Discord's shop and from games. */
export const createWishlistActions = (
  context: ActionContext,
  { loadProfile }: Pick<ReturnType<typeof createUserActions>, 'loadProfile'>,
) => {
  const { rest, dispatcher, stores } = context;

  /** The `updated_at` that each wishlist was loaded with. Another one means that it changed. */
  const versions = new Map<string, string | null | undefined>();

  /** Looks at wishlists that are being saved, by their owner. */
  const marking = new Map<string, Promise<void>>();

  const getProfile = (userId: string) => findProfile(stores.profiles.getState(), userId);
  const getOwnId = () => stores.currentUser.getState().user?.id ?? '';
  const getLoaded = (wishlistId: string) => stores.wishlists.getState().wishlists[wishlistId];

  const setWishlist = (wishlist: Wishlist) => {
    dispatcher.dispatch('WISHLIST_CHANGE', { wishlistId: wishlist.id, wishlist: toLoaded(wishlist) });
  };

  const setProfileFields = (userId: string, fields: Partial<Profile>) => {
    dispatcher.dispatch('PROFILE_FIELDS_CHANGE', { userId, fields });
  };

  /** Discord sends nothing when the settings of a wishlist change. */
  const reloadOwnProfile = async () => {
    const userId = getOwnId();

    dispatcher.dispatch('PROFILE_OUTDATED', { userId });
    await loadProfile(userId);
  };

  const fetchWishlist = createLoader<Wishlist>(context, {
    get: getLoaded,
    set: (wishlistId, wishlist) => dispatcher.dispatch('WISHLIST_CHANGE', { wishlistId, wishlist }),
    request: (wishlistId) => rest.get<Wishlist>(Routes.wishlists.root(wishlistId), { query: { source: SOURCE } }),
  });

  /** Shows the items like this until the request is through, and puts them back when it fails. */
  const changeItems = async (
    items: (known: WishlistItem[]) => WishlistItem[],
    send: (id: string) => Promise<Wishlist>,
  ) => {
    const wishlistId = getWishlistId(getProfile(getOwnId()));

    if (!wishlistId) {
      return;
    }

    const previous = getLoaded(wishlistId);

    if (previous?.value) {
      const wishlist = { ...previous.value, wishlist_items: items(previous.value.wishlist_items) };

      dispatcher.dispatch('WISHLIST_CHANGE', { wishlistId, wishlist: { ...previous, value: wishlist } });
    }

    try {
      setWishlist(await send(wishlistId));
    } catch (error) {
      if (previous) {
        dispatcher.dispatch('WISHLIST_CHANGE', { wishlistId, wishlist: previous });
      }

      throw error;
    }
  };

  const sendSeen = async (userId: string) => {
    try {
      const { sections } = await rest.put<ProfileReadState>(Routes.me.profileReadState(userId), {
        body: { sections: ['wishlist'] },
      });

      const known = getProfile(userId)?.profile_read_state?.sections;

      setProfileFields(userId, { profile_read_state: { sections: { ...known, ...sections } } });
    } catch {
      // It's still new the next time then.
    } finally {
      marking.delete(userId);
    }
  };

  dispatcher.subscribe('LOGOUT', () => versions.clear());

  return {
    /**
     * Gets someone's wishlist when it isn't there or changed. Their profile has to be loaded before, because it says
     * which wishlist is theirs. It gives null when they have none or it failed.
     */
    load: async (userId: string): Promise<Wishlist | null> => {
      const profile = getProfile(userId);
      const wishlistId = getWishlistId(profile);

      if (!wishlistId) {
        return null;
      }

      const version = getWishlistSettings(profile)?.updated_at;
      const force = getLoaded(wishlistId)?.loadedAt === 0 || (Boolean(version) && versions.get(wishlistId) !== version);

      const wishlist = await fetchWishlist(wishlistId, { force });

      if (wishlist) {
        versions.set(wishlistId, version);
      }

      return wishlist;
    },

    /** Puts something on the user's wishlist. */
    add: async (skuId: string) => {
      const wishlist = await rest.post<Wishlist>(Routes.wishlists.items, { body: { sku_id: skuId } });

      setWishlist(wishlist);

      // It was made just now.
      if (!getWishlistId(getProfile(getOwnId()))) {
        await reloadOwnProfile();
      }
    },

    remove: (skuId: string) => {
      return changeItems(
        (items) => items.filter(({ sku_id: id }) => id !== skuId),
        (wishlistId) => rest.delete<Wishlist>(Routes.wishlists.item(wishlistId, skuId)),
      );
    },

    /** Moves an item of the user's own wishlist to another place. */
    move: async (from: number, to: number) => {
      const wishlistId = getWishlistId(getProfile(getOwnId()));
      const items = (wishlistId && getLoaded(wishlistId)?.value?.wishlist_items) || [];
      const moved = moveItem(items, from, to);

      if (moved === items) {
        return;
      }

      await changeItems(
        () => moved,
        (id) =>
          rest.patch<Wishlist>(Routes.wishlists.item(id, moved[to].sku_id), {
            body: { previous_sku_id: moved[to - 1]?.sku_id ?? null, next_sku_id: moved[to + 1]?.sku_id ?? null },
          }),
      );
    },

    /** Who can see the user's wishlist. */
    setVisibility: async (visibility: WishlistVisibility) => {
      const userId = getOwnId();
      const previous = getProfile(userId)?.wishlist_settings;
      const wishlistId = getWishlistId(getProfile(userId));

      if (!previous || !wishlistId) {
        return;
      }

      const settings = { ...previous, [wishlistId]: { ...previous[wishlistId], visibility } };

      setProfileFields(userId, { wishlist_settings: settings });

      try {
        await rest.patch(Routes.wishlists.own(wishlistId), { body: { visibility } });
      } catch (error) {
        setProfileFields(userId, { wishlist_settings: previous });

        throw error;
      }

      await reloadOwnProfile();
    },

    /** Call it while someone else's wishlist is shown. What's in it isn't new after that. */
    markSeen: (userId: string) => {
      const profile = getProfile(userId);
      const wishlistId = getWishlistId(profile);
      const isCurrent = wishlistId !== null && versions.get(wishlistId) === getWishlistSettings(profile)?.updated_at;

      if (userId === getOwnId() || !isCurrent || !isWishlistUnseen(profile)) {
        return Promise.resolve();
      }

      const current = marking.get(userId) ?? sendSeen(userId);

      marking.set(userId, current);

      return current;
    },
  };
};
