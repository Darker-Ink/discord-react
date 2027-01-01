import type { StoreApi } from 'zustand/vanilla';
import { isEqual } from '@core/lib';
import { hasEmojiRole } from '@core/permissions';
import type { CustomEmoji, Guild, Sticker } from '@core/types';
import { createDerivedStore } from './createDerivedStore';
import type { CurrentUserState } from './currentUser';
import type { GuildsState } from './guilds';
import type { MembersState } from './members';

export interface ExpressionsState {
  /** Every emoji of the user's servers, by id. Also the ones for roles that the user doesn't have. */
  emojis: Record<string, CustomEmoji>;

  /** What the user gets to see of the emojis, by server id. Sorted by name. Some of them may still need Nitro. */
  usableEmojis: Record<string, CustomEmoji[]>;

  /** Every sticker of the user's servers, by id. */
  stickers: Record<string, Sticker>;
}

interface UsedStores {
  guilds: StoreApi<GuildsState>;
  members: StoreApi<MembersState>;
  currentUser: StoreApi<CurrentUserState>;
}

interface GuildExpressions {
  source: Pick<Guild, 'emojis' | 'stickers'>;
  roleIds: string[];
  emojis: CustomEmoji[];
  usable: CustomEmoji[];
}

const compareNames = (a: CustomEmoji, b: CustomEmoji) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0);

const collect = ({ id: guildId, emojis, stickers }: Guild, roleIds: string[]): GuildExpressions => {
  const custom = emojis.flatMap((emoji): CustomEmoji[] => {
    return emoji.id ? [{ ...emoji, id: emoji.id, name: emoji.name ?? '', guildId }] : [];
  });

  return {
    source: { emojis, stickers },
    roleIds,
    emojis: custom,
    usable: custom.filter((emoji) => hasEmojiRole(emoji, { roles: roleIds })).sort(compareNames),
  };
};

/** Finds emojis and stickers by their id, without going through every server. */
export const createExpressionsStore = (stores: UsedStores): StoreApi<ExpressionsState> => {
  let known = new Map<string, GuildExpressions>();

  /** Servers and members change all the time, but what matters here hardly ever does. */
  const update = (guild: Guild, roleIds: string[]) => {
    const old = known.get(guild.id);

    return old?.source.emojis === guild.emojis &&
      old.source.stickers === guild.stickers &&
      isEqual(old.roleIds, roleIds)
      ? old
      : collect(guild, roleIds);
  };

  return createDerivedStore<ExpressionsState>(
    [stores.guilds, stores.members, stores.currentUser],
    { emojis: {}, usableEmojis: {}, stickers: {} },
    (previous) => {
      const { guilds } = stores.guilds.getState();
      const { members } = stores.members.getState();
      const userId = stores.currentUser.getState().user?.id ?? '';

      const next = new Map(
        Object.values(guilds).map((guild) => [guild.id, update(guild, members[guild.id]?.[userId]?.roles ?? [])]),
      );

      const isSame = next.size === known.size && [...next].every(([id, expressions]) => known.get(id) === expressions);

      known = next;

      if (isSame) {
        return previous;
      }

      const all = [...next.values()];

      return {
        emojis: Object.fromEntries(all.flatMap(({ emojis }) => emojis.map((emoji) => [emoji.id, emoji]))),
        usableEmojis: Object.fromEntries([...next].map(([guildId, { usable }]) => [guildId, usable])),

        stickers: Object.fromEntries(
          all.flatMap(({ source }) => source.stickers.map((sticker) => [sticker.id, sticker])),
        ),
      };
    },
  );
};
