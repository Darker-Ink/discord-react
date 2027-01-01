import {
  PreloadedUserSettings_ChannelSettings as ChannelSettings,
  PreloadedUserSettings_GuildSettings as GuildSettings,
} from 'discord-protos/dist/discord_protos/discord_users/v1/PreloadedUserSettings';
import type { ActionContext } from '@core/actions/context';
import type { SettingsEditor } from '@core/actions/settings/createSettingsEditor';
import { SaveDelay } from '@core/constants';
import { createUnreadChannelReader } from '@core/inbox';

/** The settings have DMs as a server of their own. */
const PRIVATE_GUILD_ID = '0';

/** The channels with new messages. */
export const createUnreadChannelActions = (context: ActionContext, { edit }: Pick<SettingsEditor, 'edit'>) => ({
  ...createUnreadChannelReader(context.stores, context.permissions),

  /** Whether the messages of a channel are hidden in the list. It's kept until the user opens it again. */
  setUnreadCollapsed: (channelId: string, isCollapsed: boolean) => {
    const guildId = context.stores.channels.getState().channels[channelId]?.guild_id ?? PRIVATE_GUILD_ID;

    edit(
      'settings',
      'guilds',
      (section) => {
        section.guilds[guildId] ??= GuildSettings.create();
        section.guilds[guildId].channels[channelId] ??= ChannelSettings.create();
        section.guilds[guildId].channels[channelId].collapsedInInbox = isCollapsed;
      },
      { delay: SaveDelay.Often },
    );
  },
});
