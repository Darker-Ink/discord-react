import type { ActionContext } from '@core/actions/context';
import { createSession } from '@core/actions/session';
import { ME, Routes } from '@core/constants';
import type { AppEvents } from '@core/events';
import type { RawMember } from '@core/gateway/normalize';
import type { ProfileMetadata, TypingStyle, User } from '@core/types';

/** Images are data URIs. What's null is removed. */
interface AvatarChanges {
  avatar?: string | null;
  avatar_description?: string | null;

  /** One of the recent avatars, in place of a new image. */
  avatar_id?: string;

  avatar_decoration_sku_id?: string | null;
  display_name_font_id?: number | null;
  display_name_effect_id?: number | null;
  display_name_colors?: number[] | null;
}

export interface AccountChanges extends AvatarChanges {
  username?: string;
  global_name?: string | null;
  email?: string;

  /** From `verifyEmailCode`. Proves that the user can read the old address. */
  email_token?: string;

  /** Needed for the name, the email and the password. */
  password?: string;

  new_password?: string;
  nameplate_sku_id?: string | null;
  typing_indicator_style?: TypingStyle | null;
  primary_guild_id?: string | null;

  /** Like `2000-12-31`. Can only be set once. */
  date_of_birth?: string;

  flags?: number;
}

/** How the user looks in one server. */
export interface MemberIdentityChanges extends AvatarChanges {
  nick?: string | null;
  collectibles?: { nameplate: { sku_id: string } | null };
}

export interface ProfileChanges {
  bio?: string | null;
  pronouns?: string | null;
  banner?: string | null;
  accent_color?: number | null;
  theme_colors?: [primary: number | null, accent: number | null] | null;
  popout_animation_particle_type?: string | null;

  /** The profile effect and the frame. What isn't in it is taken off. */
  collectibles_sku_ids?: string[];
}

export interface RecentAvatar {
  id: string;
  storage_hash: string;
  description?: string | null;
}

export const createProfileActions = (context: ActionContext) => {
  const { rest, dispatcher, stores } = context;
  const session = createSession(context);

  return {
    updateAccount: async (changes: AccountChanges) => {
      const { token, ...user } = await rest.patch<User & { token?: string }>(Routes.me.root, { body: changes });

      if (token) {
        session.replaceToken(token);
      }

      dispatcher.dispatch('USER_UPDATE', user);
    },

    isUsernameTaken: async (username: string) => {
      const { taken } = await rest.post<{ taken: boolean }>(Routes.me.isUsernameTaken, {
        body: { username },
      });

      return taken;
    },

    /** The bio, banner and colors. With a server, only how they are there. */
    updateProfile: async (changes: ProfileChanges, guildId: string | null = null) => {
      const path = guildId ? Routes.members.profile(guildId, ME) : Routes.users.profile(ME);
      const metadata = await rest.patch<ProfileMetadata>(path, { body: changes });
      const userId = stores.currentUser.getState().user?.id;

      if (userId) {
        dispatcher.dispatch('PROFILE_UPDATED', { userId, guildId, metadata });
      }
    },

    updateMemberIdentity: async (guildId: string, changes: MemberIdentityChanges) => {
      const member = await rest.patch<RawMember>(Routes.members.root(guildId, ME), { body: changes });

      dispatcher.dispatch('GUILD_MEMBER_UPDATE', {
        ...member,
        guild_id: guildId,
      } as AppEvents['GUILD_MEMBER_UPDATE']);
    },

    getRecentAvatars: async () => {
      const { avatars } = await rest.get<{ avatars: RecentAvatar[] }>(Routes.me.avatars);

      return avatars;
    },

    removeRecentAvatar: (avatarId: string) => rest.delete(Routes.me.avatar(avatarId)),

    /** Shows the tag of a server next to the name. Null hides it. */
    setServerTag: async (guildId: string | null) => {
      const changes = await rest.put<Partial<User>>(Routes.me.serverTag, {
        body: { identity_guild_id: guildId, identity_enabled: guildId !== null },
      });

      const { user } = stores.currentUser.getState();

      if (user) {
        dispatcher.dispatch('USER_UPDATE', { ...user, ...changes });
      }
    },
  };
};
