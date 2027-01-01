import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './dms' };

export default defineMessages({
  ADD_FRIENDS_TO_START_MESSAGING: 'Add friends to start messaging.',
  ADD_TO_DM: 'Add to DM',
  CHANGE_ICON: 'Change\nIcon',
  CLEAN_UP_INACTIVE_GDMS_A11Y_CLEARED_SELECTION: 'Cleared selection. No Group DMs selected.',
  CLEAN_UP_INACTIVE_GDMS_A11Y_SELECTED:
    'Selected {name}. {count, plural, =0 {No Group DMs selected} one {# Group DM selected} other {# Group DMs selected}}.',
  CLEAN_UP_INACTIVE_GDMS_A11Y_SELECTED_ALL: '{count, plural, one {Selected # Group DM} other {Selected # Group DMs}}.',
  CLEAN_UP_INACTIVE_GDMS_A11Y_UNSELECTED:
    'Unselected {name}. {count, plural, =0 {No Group DMs selected} one {# Group DM selected} other {# Group DMs selected}}.',
  CLEAN_UP_INACTIVE_GDMS_EMPTY_SUBTEXT: 'Looks like everything is tidy already.',
  CLEAN_UP_INACTIVE_GDMS_EMPTY_TITLE: 'No Group DMs to Clean Up',
  CLEAN_UP_INACTIVE_GDMS_ERROR_TOAST: "Couldn't leave those Group DMs. Please try again.",
  CLEAN_UP_INACTIVE_GDMS_IN_PROGRESS_TOAST: 'Still leaving your last batch of Group DMs. Hang tight!',
  CLEAN_UP_INACTIVE_GDMS_LEAVE_CTA:
    '{count, plural, one {Leave # Group DM Silently} other {Leave # Group DMs Silently}}',
  CLEAN_UP_INACTIVE_GDMS_LEAVE_CTA_EMPTY: 'Leave Group DMs Silently',
  CLEAN_UP_INACTIVE_GDMS_LEAVING_TOAST: '{count, plural, one {Left # Group DM} other {Left # Group DMs}}',
  CLEAN_UP_INACTIVE_GDMS_RATE_LIMITED_FALLBACK_TOAST:
    'You’re cleaning up Group DMs too quickly. Please wait a moment and try again.',
  CLEAN_UP_INACTIVE_GDMS_RATE_LIMITED_TOAST:
    'You’re cleaning up Group DMs too quickly. Try again in {seconds, plural, one {# second} other {# seconds}}.',
  CLEAN_UP_INACTIVE_GDMS_SELECT_ALL: 'Select All',
  CLEAN_UP_INACTIVE_GDMS_SELECT_LIMIT: 'Select {count, number}',
  CLEAN_UP_INACTIVE_GDMS_SORT: 'Sort',
  CLEAN_UP_INACTIVE_GDMS_SORT_A11Y_LABEL: 'Sort Group DMs',
  CLEAN_UP_INACTIVE_GDMS_SORT_NEWEST: 'Newest',
  CLEAN_UP_INACTIVE_GDMS_SORT_OLDEST: 'Oldest',
  CLEAN_UP_INACTIVE_GDMS_SUBTITLE:
    'Leave up to 1,000 Group DMs at once without notifying anyone. Only Group DMs inactive for ~6 months are shown.',
  CLEAN_UP_INACTIVE_GDMS_TITLE: 'Clean Up Inactive Group DMs',
  CLEAN_UP_INACTIVE_GDMS_UNSELECT_ALL: 'Unselect All',
  CREATE_GROUP_MESSAGE: 'Create Group Message',
  CREATE_MESSAGE: 'Create Message',
  DISCARD_CHANGES: 'Discard unsaved changes?',
  DISCARD_CHANGES_CANCEL: 'Keep Editing',
  DISCARD_CHANGES_CONFIRM: 'Discard',
  DISCARD_CHANGES_DESCRIPTION: 'You have unsaved changes, are you sure you want to discard them?',
  EDIT_GDM_ICON: 'Edit Group Icon',
  FRIEND_REQUESTS_OTHER_MODAL_DESCRIPTION: "These requests are from accounts you've ignored, or that appear to be spam",
  FRIEND_REQUESTS_OTHER_MODAL_TITLE: 'Other requests',
  FRIEND_REQUESTS_SPAM_AND_IGNORED_MODAL_IGNORED: 'Ignored',
  FRIEND_REQUESTS_SPAM_AND_IGNORED_MODAL_SPAM: 'Potential spam',
  GDM_NAME_INPUT_LABEL: 'Group Name (optional)',
  GROUP_DM_ADD_FRIENDS: 'Add Friends to DM',
  GROUP_DM_INVITE_CONFIRM: 'Confirm New Group',
  GROUP_DM_INVITE_CONFIRM_BUTTON: 'Create Group',
  GROUP_DM_INVITE_CONFIRM_DESCRIPTION:
    'You already have a group with these people! Are you sure you want to create a new one?',
  GROUP_DM_INVITE_EMPTY_EXPERIMENT: 'No results found.',
  GROUP_DM_INVITE_EMPTY_SUBTITLE_DM: 'Search your friends or people from your servers.',
  GROUP_DM_INVITE_EMPTY_SUBTITLE_GROUP_DM: "Can't find them? Try sending an invite link.",
  GROUP_DM_INVITE_FRIEND_ADDED_ANNOUNCEMENT: 'Added {username} to group',
  GROUP_DM_INVITE_FRIEND_REMOVED_ANNOUNCEMENT: 'Removed {username} from group',
  GROUP_DM_INVITE_FULL_MAIN: 'The party is full!',
  GROUP_DM_INVITE_FULL_SUB2: 'This group has a {number} member limit.',
  GROUP_DM_INVITE_LINK: 'Or, send an invite link',
  GROUP_DM_INVITE_LINK_CREATE: 'Create',
  GROUP_DM_INVITE_LINK_EXAMPLE: 'example',
  GROUP_DM_INVITE_MEMBER_LIMIT: 'Group DMs can have up to {number} members.',
  GROUP_DM_INVITE_NOT_FRIENDS: 'You need to be friends with **{username}** to start a group DM.',
  GROUP_DM_INVITE_RECIPIENT_RESULTS: 'Recipient results',
  GROUP_DM_INVITE_REMAINING_PEOPLE:
    '{number, plural, one {You can add 1 more person.} other {You can add # more people.}}',
  GROUP_DM_INVITE_SELECT_EXISTING: 'Existing Groups',
  GROUP_DM_INVITE_SEND_ERROR: "Couldn't send invites, please try again.",
  GROUP_DM_INVITE_SEND_ERROR_TO_USERS:
    "{inviteCount, plural, =1 {Couldn't send an invite to {username1}} =2 {Couldn't send invites to {username1} and {username2}} other {Couldn't send invites to {username1}, {username2}, and {remaining, plural, one {# other} other {# others}}}}",
  GROUP_DM_INVITE_SUBTITLE: 'Add friends or server members to group DMs.',
  GROUP_DM_INVITE_SUBTITLE_NON_FRIENDS: 'Non-friends in mutual servers will need to accept your invite before joining.',
  GROUP_DM_INVITE_TO: 'To:',
  GROUP_DM_MEMBER_COUNT: '{members, plural, one {# Member} other {# Members}}',
  GROUP_NAME: 'Group Name',
  GUILD_MEMBERS: 'Server Members',
  INVITE_COPIED: 'Copied',
  INVITE_SENT_TO_USERS:
    '{inviteCount, plural, =1 {Invite sent to {username1}} =2 {Invite sent to {username1} and {username2}} other {Invite sent to {username1}, {username2}, and {remaining, plural, one {# other} other {# others}}}}',
  INVITE_TO_GROUP_DM: 'Invite to Group DM',
  LEAVE_GROUP_DM_BODY:
    "Are you sure you want to leave **{name}**? You won't be able to rejoin this group unless you are re-invited.",
  LEAVE_GROUP_DM_MANAGED_BODY:
    "Are you sure you want to leave? You won't be able to rejoin this group unless\n**{name}** adds you again.",
  LEAVE_GROUP_DM_MANAGED_TITLE: 'Leave {name} Group',
  LEAVE_GROUP_DM_SILENTLY: 'Leave without notifying other members',
  LEAVE_GROUP_DM_TITLE: "Leave '{name}'",
  MUTUAL_GUILDS_COUNT: '{count, plural, one {# Mutual Server} other {# Mutual Servers}}',
  NEW_MESSAGE: 'New Message',
  RATE_LIMITED_TRY_AGAIN_IN: 'Try again in {duration}',
  REMOVE_ICON: 'Remove Icon',
});
