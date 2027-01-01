import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './stages' };

export default defineMessages({
  CHANNEL_PERMISSIONS_MODERATOR_DESCRIPTION:
    "Stage moderators are Speakers who can add and remove other Speakers. They can also start the Stage event. Stage moderators don't have to be mods of the server.",
  GUILD_NOTIFY_MEMBERS_ENABLED_NEW_V2: 'Notify @everyone',
  NOT_NOW: 'Not Now',
  PRIVATE_CHANNEL_ADD_MEMBERS_MODAL_PLACEHOLDER: 'e.g. Moderators, @wumpus',
  PRIVATE_CHANNEL_ADD_MEMBERS_MODAL_SUBTITLE: 'Add individual members by starting with @, or type a role name',
});
