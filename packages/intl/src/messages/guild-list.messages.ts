import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './guild-list' };

export default defineMessages({
  ADD_A_SERVER: 'Add a Server',
  CREATE_SERVER_BUTTON_CTA: 'Create a server',
  DISCOVER: 'Discover',
  DM_TOOLTIP_A11Y_LABEL: '{name} {mentions, plural, =0 {} one {, # unread message} other {, # unread messages}}',
  FORM_LABEL_MUTED: 'Muted',
  GUILDS_BAR_A11Y_LABEL: 'Servers sidebar',
  GUILD_ACTIONS_MENU_LABEL: 'Server Actions',
  GUILD_FOLDER_TOOLTIP_A11Y_LABEL:
    '{folderName}, folder {mentions, plural, =0 {} one {, # unread mention} other {, # unread mentions}}',
  GUILD_TOOLTIP_A11Y_ACTIVITY_EVENT: 'Scheduled event',
  GUILD_TOOLTIP_A11Y_ACTIVITY_SCREENSHARE: 'Screenshare active',
  GUILD_TOOLTIP_A11Y_ACTIVITY_STAGE: 'Live stage active',
  GUILD_TOOLTIP_A11Y_ACTIVITY_VIDEO: 'Video call active',
  GUILD_TOOLTIP_A11Y_ACTIVITY_VOICE: 'Voice call active',
  GUILD_TOOLTIP_A11Y_LABEL: '{mentions, plural, =0 {} one {# mention,} other {# mentions,}} {guildName}',
  GUILD_TOOLTIP_A11Y_LABEL_UNREADS: 'Unread messages, {guildName}',
  INVITES_DISABLED_TOOLTIP: 'Invites paused for this server',
  JOIN_SERVER_BUTTON_CTA: 'Join a server',
  MOVE_TO_FOLDER: 'Folder',
  MOVE_TO_FOLDER_FIRST: 'First in Folder',
  MOVE_TO_FOLDER_LAST: 'Last in Folder',
  MOVE_TO_LIST_FIRST: 'First in List',
  MOVE_TO_LIST_LAST: 'Last in List',
  MOVE_TO_MENU: 'Move to...',
  MOVE_TO_NO_FOLDER: 'No Folder',
  NEW_MENTIONS_COUNT: '{count, plural, one {# New Mention} other {# New Mentions}}',
  NEW_UNREADS: 'New Unreads',
  PARTIAL_OUTAGE:
    '{count, plural, one {**1** other server is unavailable due to a temporary outage.}\nother {**#** other servers are unavailable due to a temporary outage.}}',
  PARTIAL_OUTAGE_A11Y:
    "{count, plural, one {# server is unavailable due to a temporary outage.} other {# servers are unavailable due to a temporary outage.}} Discord's Twitter should have more information.",
  SERVERS: 'Servers',
  SERVER_FOLDER_COLLAPSE_ALL: 'Close All Folders',
  SERVER_FOLDER_MARK_AS_READ: 'Mark Folder As Read',
  SERVER_FOLDER_PLACEHOLDER: 'Server Folder',
  SERVER_FOLDER_SETTINGS: 'Folder Settings',
  VIEW_AS_ROLES_MENTIONS_WARNING: "You are viewing as roles. Notifications may be in channels you can't see.",
});
