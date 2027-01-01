import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './moderation' };

export default defineMessages({
  APPLICATION_STORE_LISTING_PURCHASE_GENERIC_ERROR: 'Something went wrong. Please try again later or contact support.',
  BAN: 'Ban',
  BAN_CONFIRM_TITLE_V2: 'Ban {username}?',
  BAN_MULTIPLE_CONFIRM_TITLE_V2: 'Ban {count, plural, one {# member} other {# members}}?',
  BAN_MULTIPLE_FAILED_TOAST: 'Mass ban failed',
  BAN_REASON: 'Ban Reason',
  BAN_REASON_OPTION_BREAKING_RULES: 'Breaking server rules',
  BAN_REASON_OPTION_HACKED_ACCOUNT: 'Compromised or hacked account',
  BAN_REASON_OPTION_SPAM_ACCOUNT: 'Suspicious or spam account',
  BAN_REASON_REQUIRED_ERROR: 'Ban reason must be provided',
  COUNT_REMAINING: '+{count} more',
  DELETE_MESSAGE_HISTORY_OPTION_12HR: 'Previous 12 Hours',
  DELETE_MESSAGE_HISTORY_OPTION_1HR: 'Previous Hour',
  DELETE_MESSAGE_HISTORY_OPTION_24HR: 'Previous 24 Hours',
  DELETE_MESSAGE_HISTORY_OPTION_3D: 'Previous 3 Days',
  DELETE_MESSAGE_HISTORY_OPTION_6HR: 'Previous 6 Hours',
  DELETE_MESSAGE_HISTORY_OPTION_7D: 'Previous 7 Days',
  DELETE_MESSAGE_HISTORY_OPTION_NONE: "Don't Delete Any",
  DISABLE_GUILD_COMMUNICATION_BODY_HEADER:
    'Members who are in timeout are temporarily not allowed to chat or react in text channels. They are also not allowed to connect to voice or Stage channels. [Learn more.]({helpdeskArticle})',
  DURATION_MINS: '{mins, plural, one {# min} other {# mins}}',
  DURATION_SECS: '{secs, plural, one {# sec} other {# secs}}',
  DURATION_WEEKS: '{weeks, plural, one {# week} other {# weeks}}',
  FORM_HELP_LAST_SEEN_1:
    'Pruning will kick **{members, plural, =-1 {[calculating...] members} one {# member} other\n{# members}}** who have not been seen on Discord in **{days, plural, one {# day} other {# days}}**\nand are not assigned to any roles. They can rejoin the server using a new invite.',
  FORM_HELP_LAST_SEEN_1_PROGRESS:
    'Pruning will kick **{members, plural, =-1 {[calculating...] members} one {[calculating...] # member} other\n{[calculating...] # members}}** who have not been seen on Discord in **{days, plural, one {# day} other {# days}}**\nand are not assigned to any roles. They can rejoin the server using a new invite.',
  FORM_HELP_LAST_SEEN_WITH_ROLES_1:
    "Pruning will kick **{members, plural, =-1 {[calculating...] members} one {# member} other\n{# members}}** who have not been seen on Discord in **{days, plural, one {# day} other {# days}}**\nand are assigned to just the roles you've selected. Members who are not assigned to any roles are still included. They can rejoin the server using a new invite.",
  FORM_HELP_LAST_SEEN_WITH_ROLES_1_PROGRESS:
    "Pruning will kick **{members, plural, =-1 {[calculating...] members} one {[calculating...] # member} other\n{[calculating...] # members}}** who have not been seen on Discord in **{days, plural, one {# day} other {# days}}**\nand are assigned to just the roles you've selected. Members who are not assigned to any roles are still included. They can rejoin the server using a new invite.",
  FORM_LABEL_DELETE_MESSAGE_HISTORY: 'Delete Message History',
  FORM_LABEL_LAST_SEEN: 'Last Seen',
  FORM_LABEL_REASON_BAN: 'Reason for Ban',
  FORM_LABEL_REASON_KICK: 'Reason for Kick',
  GUILD_AUTOMOD_ACTIONS_BLOCK_MESSAGE_MODAL_CUSTOM_MESSAGE_PLACEHOLDER: 'Enter your custom message',
  GUILD_AUTOMOD_ACTIONS_BLOCK_MESSAGE_MODAL_DESCRIPTION:
    "Your custom message will be shown when AutoMod blocks a member's message. This is a chance to help members understand your server's guidelines!",
  GUILD_AUTOMOD_ACTIONS_BLOCK_MESSAGE_MODAL_TITLE: 'Edit Custom Message',
  GUILD_AUTOMOD_ACTIONS_DISABLE_GUILD_COMMUNICATION_FOR_USER: 'Timeout member',
  GUILD_AUTOMOD_ACTIONS_FLAG_TO_CHANNEL_MODAL_CHANNEL_HELPER:
    'Anyone with access to this text channel will see the alert.',
  GUILD_AUTOMOD_ACTIONS_FLAG_TO_CHANNEL_MODAL_CHANNEL_PLACEHOLDER: 'Select a text channel',
  GUILD_AUTOMOD_ACTIONS_FLAG_TO_CHANNEL_MODAL_DESCRIPTION:
    'Choose a channel to post the alert message to. The alert will contain the flagged message contents, author, and channel it was originally posted to.',
  GUILD_AUTOMOD_ACTIONS_FLAG_TO_CHANNEL_MODAL_ERROR_NO_CHANNEL: 'Please select a channel.',
  GUILD_AUTOMOD_ACTIONS_FLAG_TO_CHANNEL_NAME: 'Send alert',
  GUILD_AUTOMOD_DISABLE_GUILD_COMMUNICATION_MODAL_DESCRIPTION:
    'Choose how long you want to timeout a member if they break this rule. Members in timeout are temporarily not allowed to chat, react in text channels, or connect to voice or Stage channels.',
  GUILD_AUTOMOD_DISABLE_GUILD_COMMUNICATION_PLACEHOLDER: 'Choose duration',
  GUILD_AUTOMOD_REMOVE_MENTION_RAID_MODAL_BODY:
    'Are you sure you want to remove all message restrictions that were placed on this server due to a suspected mention raid?',
  GUILD_AUTOMOD_REMOVE_MENTION_RAID_MODAL_TITLE: 'Remove Mention Raid Restrictions',
  GUILD_AUTOMOD_REMOVE_RULE_CONFIRM_DESCRIPTION: 'Are you sure you want to remove the "{ruleName}" AutoMod rule?',
  GUILD_AUTOMOD_REMOVE_RULE_CONFIRM_TITLE: 'Remove Rule',
  GUILD_AUTOMOD_RULE_DELETE_ERROR_CONFIRM_MODAL_BODY:
    'The Mention Spam AutoMod rule cannot be deleted from community servers. Please disable the rule instead.',
  GUILD_AUTOMOD_RULE_DELETE_ERROR_CONFIRM_MODAL_HEADER: 'Cannot delete rule',
  GUILD_AUTOMOD_RULE_DELETE_ERROR_DEFAULT_RULE: 'This default AutoMod rule can’t be deleted. Disable it instead.',
  GUILD_AUTOMOD_WARNING_UNSAVED_CHANGES_DESCRIPTION:
    'You have unsaved changes to the "{ruleName}" AutoMod rule. Are you sure you want to stop editing without saving?',
  GUILD_AUTOMOD_WARNING_UNSAVED_CHANGES_TITLE: 'Unsaved Changes',
  GUILD_COMMUNICATION_DISABLED_DURATION: 'Duration',
  GUILD_COMMUNICATION_DISABLED_REASON: 'Reason',
  GUILD_COMMUNICATION_DISABLED_REASON_PLACEHOLDER:
    'Enter a reason. This will only be visible in the Audit Log and will not be shown to the member.',
  GUILD_COMMUNICATION_DISABLED_SUCCESS: '{user} Timed Out',
  GUILD_ENABLE_COMMUNICATION_CTA:
    'Remove it now to let them post and react to messages, and join voice and stage channels. [Learn More]({link})',
  GUILD_ENABLE_COMMUNICATION_HEADER: 'Remove Timeout',
  GUILD_ENABLE_COMMUNICATION_SUCCESS: 'Timeout Removed',
  GUILD_ENABLE_COMMUNICATION_TIME_REMAINING: '{username} has $[](countdown) remaining in timeout.',
  KICK: 'Kick',
  KICK_USER_BODY:
    'Are you sure you want to kick {user} from the server? They will be able to rejoin again with a new invite.',
  KICK_USER_FROM_SERVER: 'Kick {user} from Server',
  LAST_SEEN: 'more than {days, plural, one {# day} other {# days}} ago',
  MEMBER_SAFETY_BULK_KICK_BODY:
    'They can rejoin with a new invite. Each kick is recorded in the audit log, and members you can’t kick are skipped.',
  MEMBER_SAFETY_BULK_KICK_FAILED_TOAST: 'Kick failed',
  MEMBER_SAFETY_BULK_KICK_PARTIAL_TOAST:
    'Kicked {succeeded, plural, one {# member} other {# members}}, {failed, number} failed',
  MEMBER_SAFETY_BULK_KICK_SUCCESS_TOAST: 'Kicked {count, plural, one {# member} other {# members}}',
  MEMBER_SAFETY_BULK_KICK_TITLE: 'Kick {count, plural, one {# member} other {# members}}?',
  MEMBER_SAFETY_BULK_REMOVE_TIMEOUT_FAILED_TOAST: 'Couldn’t remove timeouts',
  MEMBER_SAFETY_BULK_REMOVE_TIMEOUT_PARTIAL_TOAST:
    'Removed timeout for {succeeded, plural, one {# member} other {# members}}, {failed, number} failed',
  MEMBER_SAFETY_BULK_REMOVE_TIMEOUT_SUCCESS_TOAST:
    'Removed timeout for {count, plural, one {# member} other {# members}}',
  MEMBER_SAFETY_BULK_REMOVE_TIMEOUT_TITLE: 'Remove timeout from {count, plural, one {# member} other {# members}}?',
  MEMBER_SAFETY_BULK_ROLE_ACTION_LABEL: 'Role action',
  MEMBER_SAFETY_BULK_ROLE_ADD_APPLY: 'Add {count, plural, =0 {Roles} one {# Role} other {# Roles}}',
  MEMBER_SAFETY_BULK_ROLE_ADD_EMPTY: 'There are no roles you can add.',
  MEMBER_SAFETY_BULK_ROLE_ADD_LIST_LABEL: 'Roles to add',
  MEMBER_SAFETY_BULK_ROLE_EDIT_TITLE: 'Edit roles for {count, plural, one {# member} other {# members}}',
  MEMBER_SAFETY_BULK_ROLE_FAILED_TOAST: 'Role update failed',
  MEMBER_SAFETY_BULK_ROLE_PARTIAL_TOAST:
    'Roles updated for {succeeded, plural, one {# member} other {# members}}, {failed, number} failed',
  MEMBER_SAFETY_BULK_ROLE_REMOVE_APPLY: 'Remove {count, plural, =0 {Roles} one {# Role} other {# Roles}}',
  MEMBER_SAFETY_BULK_ROLE_REMOVE_EMPTY: 'None of the selected members have a role you can remove.',
  MEMBER_SAFETY_BULK_ROLE_REMOVE_LABEL:
    '{roleName} $[({held, number}/{total, number})](countHook)$[, {held, number} of {total, number} have it](accessibleCountHook)',
  MEMBER_SAFETY_BULK_ROLE_REMOVE_LIST_LABEL: 'Roles to remove',
  MEMBER_SAFETY_BULK_ROLE_SELECTED_LIST_LABEL: 'Selected members',
  MEMBER_SAFETY_BULK_ROLE_SELECTED_MORE: '{first}, {second}, [+{count, number} more](onOpen)',
  MEMBER_SAFETY_BULK_ROLE_SELECTED_PREFIX: 'Editing roles for:',
  MEMBER_SAFETY_BULK_ROLE_STARTED_TOAST: 'Updating roles…',
  MEMBER_SAFETY_BULK_ROLE_SUCCESS_TOAST: 'Roles updated for {count, plural, one {# member} other {# members}}',
  MEMBER_SAFETY_BULK_ROLE_TOO_MANY_ROLES: 'You can pick up to {max, number} roles at a time',
  MEMBER_SAFETY_BULK_TIMEOUT_FAILED_TOAST: 'Timeout failed',
  MEMBER_SAFETY_BULK_TIMEOUT_PARTIAL_TOAST:
    'Timed out {succeeded, plural, one {# member} other {# members}}, {failed, number} failed',
  MEMBER_SAFETY_BULK_TIMEOUT_SUCCESS_TOAST: 'Timed out {count, plural, one {# member} other {# members}}',
  MEMBER_SAFETY_BULK_TIMEOUT_TITLE: 'Timeout {count, plural, one {# member} other {# members}}',
  NO_BAN_REASON: 'No reason provided',
  OTHER: 'Other',
  PRUNE: 'Prune',
  PRUNE_MEMBERS: 'Prune Members',
  PRUNE_WITH_ROLES: 'Also include members with these roles',
  REMOVE_TIME_OUT: 'Remove Timeout',
  REPORT_TO_MOD_RESOLVE_CONFIRM_DESCRIPTION:
    'This will update the status of the flag to "Resolved". You can view and reopen them.',
  REPORT_TO_MOD_RESOLVE_CONFIRM_DONT_SHOW_AGAIN: "Don't show again",
  REPORT_TO_MOD_RESOLVE_CONFIRM_HEADER: 'Resolve flag?',
  REPORT_TO_MOD_RESOLVE_CONFIRM_RESOLVE: 'Resolve',
  REVOKE_BAN: 'Revoke Ban',
  ROLE_ADD_MEMBERS_ROLE_DESCRIPTION: 'Select up to {numMembers} members to add to role **{roleName}**',
  ROLE_ADD_MEMBERS_SEARCH: 'Search members',
  ROLE_ADD_MEMBERS_TITLE: 'Add members',
  SETTINGS_ROLES_DELETE_BODY: 'Are you sure you want to delete the **{name}** role? This action cannot be undone.',
  SETTINGS_ROLES_DELETE_TITLE: 'Delete Role',
  SETTINGS_ROLES_DELETE_VERIFICATION_ROLE_WARNING:
    "This role is set as the server's verification role. Deleting it will remove the verification role requirement.",
  TIMEOUT_SUBMIT: 'Timeout',
});
