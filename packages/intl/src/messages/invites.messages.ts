import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './invites' };

export default defineMessages({
  BYPASS_JOIN_APPLICATIONS: 'Bypass Join Applications',
  BYPASS_JOIN_APPLICATIONS_EXPLAINER:
    'New members joining through this link will join immediately without going through join applications.',
  CONFIRM_CHANGE_DM_OWNER: 'Transfer ownership of this group to $[](usernameHook)?',
  DURATION_DAYS: '{days, plural, one {# day} other {# days}}',
  EMBEDDED_ACTIVITIES_INVITE_ACTIVITY_FOOTER_LINK_HEADER: 'Send an activity invite link to a friend',
  EMBEDDED_ACTIVITIES_INVITE_FRIENDS_TO_ACTIVITY_NAME: 'Invite friends to {applicationName}',
  EMBEDDED_ACTIVITIES_SHARE_LINK_TO_ACTIVITY:
    'Share this link with others to grant access to this server and join the activity',
  EXPIRE_AFTER: 'Expire After',
  GENERATE_A_NEW_LINK: 'Generate a New Link',
  GRANT_TEMPORARY_MEMBERSHIP: 'Grant temporary membership',
  GUILD_EVENT_INVITE_MODAL_FOOTER: 'Or, send an event invite link to a friend',
  GUILD_EVENT_INVITE_MODAL_TITLE: 'Invite friends to event',
  HUB_INVITE_HEADER: 'Invite friends to the Student Hub for your school',
  HUB_INVITE_SUBHEADER: 'A student email address is required to join.',
  INSTANT_INVITE_CHANNEL_SUBTITLE: 'Recipients will land in $[{channelName}](channelNameHook)',
  INSTANT_INVITE_EXPIRES: 'Expires',
  INSTANT_INVITE_INVITER: 'Inviter',
  INSTANT_INVITE_INVITE_CODE: 'Invite Code',
  INSTANT_INVITE_MODAL_TITLE: 'Invite friends to **{name}**',
  INVITES: 'Invites',
  INVITE_DESTINATION_CHANNEL: 'Recipients will land in $[{channelName}](channelNameHook)',
  INVITE_EDIT_LINK: 'Edit invite link.',
  INVITE_EXPIRES_DAYS_OR_USES:
    'Your invite link expires in {numDays, plural, one {# day} other {# days}}, or after {numUses, plural, one {# use} other {# uses}}.',
  INVITE_EXPIRES_DAYS_OR_USES_PLURAL:
    'Your invite link expires in {numDays, plural, one {# day} other {# days}}, or after {numUses, plural, one {# use} other {# uses}}.',
  INVITE_EXPIRES_HOURS: 'Your invite link expires in {numHours, plural, one {# hour} other {# hours}}.',
  INVITE_EXPIRES_HOURS_OR_USES:
    'Your invite link expires in {numHours, plural, one {# hour} other {# hours}}, or after {numUses, plural, one {# use} other {# uses}}.',
  INVITE_EXPIRES_MINUTES: 'Your invite link expires in 30 minutes.',
  INVITE_EXPIRES_MINUTES_OR_USES:
    'Your invite link expires in 30 minutes, or after {numUses, plural, one {# use} other {# uses}}.',
  INVITE_EXPIRES_NEVER: 'Your invite link will never expire.',
  INVITE_EXPIRES_USES: 'Your invite link expires after {numUses, plural, one {# use} other {# uses}}.',
  INVITE_FOOTER_LINK_HEADER: 'Or, send a server invite link to a friend',
  INVITE_FRIEND_MODAL_INVITE: 'Invite',
  INVITE_FRIEND_MODAL_LOADING: 'Fetching your friends list...',
  INVITE_FRIEND_MODAL_MEMBER: 'Member',
  INVITE_FRIEND_MODAL_NO_RESULTS: 'No results found',
  INVITE_FRIEND_MODAL_SENT: 'Sent',
  INVITE_PERMISSION_MODAL_TEXT: 'To add a friend to this server, ask someone with invite permissions for help.',
  INVITE_PERMISSION_MODAL_TITLE: 'Invite permission required',
  INVITE_PRIVATE_CHANNEL_WARNING: 'This channel is private, only select members and roles can view this channel.',
  INVITE_SEARCH_FOR_FRIENDS: 'Search for friends',
  INVITE_SETTINGS_TITLE: 'Server invite link settings',
  INVITE_SHARE_LINK_OWN_SERVER: 'Share this link with others to grant access to your server!',
  INVITE_SHARE_LINK_TO_STREAM: 'Share this link with others to grant access to this server and watch the stream',
  INVITE_STREAM_FOOTER_LINK_HEADER: 'Or, send a stream invite link to a friend',
  INVITE_STREAM_HEADER: 'Invite to Stream',
  INVITE_TO_SERVER_NAME: 'Invite friends to **{name}**',
  INVITE_USING_VANITY_URL: "Using this server's custom invite link.",
  LINK_SETTINGS: 'Link Settings',
  MAX_AGE_NEVER: 'Never',
  MAX_NUMBER_OF_USES: 'Max Number of Uses',
  MAX_USES: '{maxUses, plural, =0 {No limit} one {# use} other {# uses}}',
  NO_INVITES_CAPTION: 'No invites yet!',
  OPTIONAL_ROLES: 'Roles (Optional)',
  SETTINGS_INVITE_TIP_WITHOUT_CREATE: "Here's a list of all active invite links. You can revoke any one.",
  SET_INVITE_LINK_NEVER_EXPIRE: 'Set this link to never expire',
  SHARE_INVITE_LINK_FOR_ACCESS: 'Share this link with others to grant access to this server',
  STAGE_CHANNEL_INVITE_TO_STAGE_MODAL_FOOTER: 'Or, send a Stage invite link to a friend',
  STAGE_CHANNEL_INVITE_TO_STAGE_MODAL_HEADER: 'Invite friends to Stage',
  TEMPORARY_MEMBERSHIP_EXPLANATION:
    'Temporary members are automatically kicked when they disconnect unless a role\n    has been assigned',
  TOO_MANY_INVITES_ERROR:
    'The maximum number of server invites have been generated. $[View invites for this server.](inviteListHook) $[Learn more](inviteHelpHook) about how server invitations work on Discord!',
  TOO_MANY_INVITES_ERROR_MEMBER:
    'The maximum number of server invites have been generated. Admins can manage the list of invitations.',
  TRANSFER_GROUP_OWNERSHIP: 'Transfer Group Ownership',
  VIEWING_AS_ROLES_SELECT: 'Select Roles',
});
