import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './moderation' };

export default defineMessages({
  APPLICATION_STORE_LISTING_PURCHASE_GENERIC_ERROR: 'Something went wrong. Please try again later or contact support.',
  BAN_MULTIPLE_FAILED_TOAST: 'Mass ban failed',
  BAN_REASON_REQUIRED_ERROR: 'Ban reason must be provided',
  COUNT_REMAINING: '+{count} more',
  FORM_HELP_LAST_SEEN_1:
    'Pruning will kick **{members, plural, =-1 {[calculating...] members} one {# member} other\n{# members}}** who have not been seen on Discord in **{days, plural, one {# day} other {# days}}**\nand are not assigned to any roles. They can rejoin the server using a new invite.',
  FORM_HELP_LAST_SEEN_1_PROGRESS:
    'Pruning will kick **{members, plural, =-1 {[calculating...] members} one {[calculating...] # member} other\n{[calculating...] # members}}** who have not been seen on Discord in **{days, plural, one {# day} other {# days}}**\nand are not assigned to any roles. They can rejoin the server using a new invite.',
  FORM_HELP_LAST_SEEN_WITH_ROLES_1:
    "Pruning will kick **{members, plural, =-1 {[calculating...] members} one {# member} other\n{# members}}** who have not been seen on Discord in **{days, plural, one {# day} other {# days}}**\nand are assigned to just the roles you've selected. Members who are not assigned to any roles are still included. They can rejoin the server using a new invite.",
  FORM_HELP_LAST_SEEN_WITH_ROLES_1_PROGRESS:
    "Pruning will kick **{members, plural, =-1 {[calculating...] members} one {[calculating...] # member} other\n{[calculating...] # members}}** who have not been seen on Discord in **{days, plural, one {# day} other {# days}}**\nand are assigned to just the roles you've selected. Members who are not assigned to any roles are still included. They can rejoin the server using a new invite.",
  FORM_LABEL_REASON_KICK: 'Reason for Kick',
  GUILD_AUTOMOD_ACTIONS_FLAG_TO_CHANNEL_MODAL_CHANNEL_HELPER:
    'Anyone with access to this text channel will see the alert.',
  GUILD_AUTOMOD_ACTIONS_FLAG_TO_CHANNEL_MODAL_CHANNEL_PLACEHOLDER: 'Select a text channel',
  GUILD_AUTOMOD_ACTIONS_FLAG_TO_CHANNEL_MODAL_ERROR_NO_CHANNEL: 'Please select a channel.',
  GUILD_COMMUNICATION_DISABLED_REASON_PLACEHOLDER:
    'Enter a reason. This will only be visible in the Audit Log and will not be shown to the member.',
  PRUNE_WITH_ROLES: 'Also include members with these roles',
  ROLE_ADD_MEMBERS_ROLE_DESCRIPTION: 'Select up to {numMembers} members to add to role **{roleName}**',
  ROLE_ADD_MEMBERS_SEARCH: 'Search members',
  ROLE_ADD_MEMBERS_TITLE: 'Add members',
});
