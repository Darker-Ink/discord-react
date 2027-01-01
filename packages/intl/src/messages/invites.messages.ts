import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './invites' };

export default defineMessages({
  GENERATE_A_NEW_LINK: 'Generate a New Link',
  INVITE_EDIT_LINK: 'Edit invite link.',
  INVITE_FRIEND_MODAL_NO_RESULTS: 'No results found',
  INVITE_SEARCH_FOR_FRIENDS: 'Search for friends',
  NO_INVITES_CAPTION: 'No invites yet!',
  TOO_MANY_INVITES_ERROR:
    'The maximum number of server invites have been generated. $[View invites for this server.](inviteListHook) $[Learn more](inviteHelpHook) about how server invitations work on Discord!',
  TOO_MANY_INVITES_ERROR_MEMBER:
    'The maximum number of server invites have been generated. Admins can manage the list of invitations.',
});
