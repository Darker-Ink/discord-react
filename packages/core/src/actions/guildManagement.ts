import type {
  APIGuild,
  APIGuildPreview,
  ChannelType,
  GuildMFALevel,
  RESTPatchAPIGuildJSONBody,
  RESTPostAPIGuildsJSONBody,
} from 'discord-api-types/v10';
import { Routes } from '@core/constants';
import { toLoaded } from '@core/lib';
import type { BasicGuild, GameActivity, GuildProfile, GuildProfileChanges } from '@core/types';
import type { ActionContext } from './context';

/** The ids only have to be unique within the request, Discord replaces them. */
export interface NewGuildChannel {
  id: string;
  parent_id?: string | null;
  name: string;
  type: ChannelType;
}

export interface NewGuild extends Pick<RESTPostAPIGuildsJSONBody, 'name' | 'roles'> {
  /** A data URI. */
  icon?: string | null;

  channels?: NewGuildChannel[];
  system_channel_id?: string | null;

  /** Of the template that the channels and roles are from. */
  guild_template_code?: string;
}

/** Images are data URIs. */
export interface GuildChanges extends Omit<RESTPatchAPIGuildJSONBody, 'owner_id'> {
  home_header?: string | null;
  owner_configured_content_level?: number;
  moderator_reporting_enabled?: boolean;
  official_message_color?: number | null;
  verification_role_id?: string | null;

  /** The tag that members can show next to their name. */
  profile?: { tag?: string | null };
}

export interface GuildWidget {
  enabled: boolean;
  channel_id: string | null;
}

/** A server's own invite link. */
export interface GuildVanityUrl {
  /** Null or empty when it has none. */
  code: string | null;

  uses: number;

  /** Why it can't have one. */
  error?: { code: number };
}

/** Making servers, changing them as a whole, and getting rid of them. The changes arrive with a `GUILD_UPDATE`. */
export const createGuildManagementActions = ({ rest, dispatcher }: ActionContext) => ({
  /** It arrives with a `GUILD_CREATE` event. */
  create: (guild: NewGuild) => rest.post<APIGuild>(Routes.guilds.all, { body: guild }),

  leave: (guildId: string) => rest.delete(Routes.me.guild(guildId), { body: { lurking: false } }),

  /** Only the owner can do this. */
  delete: (guildId: string) => rest.post(Routes.guilds.delete(guildId)),

  update: (guildId: string, changes: GuildChanges) => {
    return rest.patch<APIGuild>(Routes.guilds.root(guildId), { body: changes });
  },

  /** The code is only for accounts without two-factor authentication. The others are asked for that. */
  transferOwnership: (guildId: string, userId: string, code: string | null = null) => {
    return rest.patch<APIGuild>(Routes.guilds.root(guildId), { body: { owner_id: userId, code } });
  },

  /** Mails the code for that. */
  sendOwnershipCode: (guildId: string) => rest.put(Routes.guilds.ownershipCode(guildId)),

  /** Whether moderators need two-factor authentication. */
  setMfaLevel: (guildId: string, level: GuildMFALevel) => rest.post(Routes.guilds.mfa(guildId), { body: { level } }),

  /** The name and icon of a server that the user isn't in. */
  getBasic: (guildId: string) => rest.get<BasicGuild>(Routes.guilds.basic(guildId)),

  /** What people who aren't in it see. */
  getPreview: (guildId: string) => rest.get<APIGuildPreview>(Routes.guilds.preview(guildId)),

  updateProfile: async (guildId: string, changes: GuildProfileChanges) => {
    const profile = await rest.patch<GuildProfile>(Routes.guilds.profile(guildId), { body: changes });

    dispatcher.dispatch('GUILD_PROFILE_CHANGE', { guildId, profile: toLoaded(profile) });
  },

  /** The games that members play the most, to pick from for the profile. */
  getTopGames: async (guildId: string) => {
    const { top_games: games } = await rest.get<{ top_games: (GameActivity & { game_application_id: string })[] }>(
      Routes.guilds.topGames(guildId),
    );

    return games;
  },

  /** The ids of the channels that are read the most, for picking the ones that new members start with. */
  getTopReadChannels: (guildId: string) => rest.get<string[]>(Routes.guilds.topReadChannels(guildId)),

  getWidget: (guildId: string) => rest.get<GuildWidget>(Routes.guilds.widget(guildId)),

  updateWidget: (guildId: string, widget: GuildWidget) => {
    return rest.patch<GuildWidget>(Routes.guilds.widget(guildId), { body: widget });
  },

  getVanityUrl: (guildId: string) => {
    return rest.get<GuildVanityUrl>(Routes.guilds.vanityUrl(guildId));
  },

  /** An empty code removes it. */
  setVanityUrl: (guildId: string, code: string) => {
    return rest.patch<GuildVanityUrl>(Routes.guilds.vanityUrl(guildId), { body: { code } });
  },
});
