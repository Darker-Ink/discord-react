import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './permissions' };

export default defineMessages({
  ADD_REACTIONS: 'Add Reactions',
  ATTACH_FILES: 'Attach Files',
  BYPASS_SLOWMODE: 'Bypass Slowmode',
  CHANGE_NICKNAME: 'Change Nickname',
  CONNECT: 'Connect',
  CREATE_FORUM_POSTS: 'Create Posts',
  CREATE_INSTANT_INVITE: 'Create Invite',
  CREATE_PRIVATE_THREADS: 'Create Private Threads',
  CREATE_PUBLIC_THREADS: 'Create Public Threads',
  DEAFEN_MEMBERS: 'Deafen Members',
  EMBED_LINKS: 'Embed Links',
  KEYBIND_PUSH_TO_TALK_PRIORITY: 'Push to Talk (Priority)',
  KICK_MEMBERS_AND_REVIEW_APPLICATIONS: 'Kick, Approve, and Reject Members',
  MANAGE_CHANNEL: 'Manage Channel',
  MANAGE_FORUM_POSTS: 'Manage Posts',
  MANAGE_NICKNAMES: 'Manage Nicknames',
  MANAGE_PERMISSIONS: 'Manage Permissions',
  MANAGE_THREADS: 'Manage Threads',
  MANAGE_THREADS_AND_FORUM_POSTS: 'Manage Threads and Posts',
  MANAGE_WEBHOOKS: 'Manage Webhooks',
  MENTION_EVERYONE: 'Mention @everyone, @here, and All Roles',
  MENTION_EVERYONE_STAGE: 'Mention @everyone when a Stage starts',
  MODERATE_MEMBER: 'Timeout Members',
  MOVE_MEMBERS: 'Move Members',
  MUTE_MEMBERS: 'Mute Members',
  PERMISSION_OVERRIDE_ACTION_LABEL: '{permissionName}, {action}',
  PERMISSION_OVERRIDE_ALLOW: 'Allow',
  PERMISSION_OVERRIDE_DENY: 'Deny',
  PERMISSION_OVERRIDE_PASSTHROUGH: 'Passthrough',
  PIN_MESSAGES: 'Pin Messages',
  PRIORITY_SPEAKER: 'Priority Speaker',
  READ_MESSAGE_HISTORY: 'Read Message History',
  READ_POST_HISTORY: 'Read Post History',
  REMOVE_ROLE_OR_USER: 'Remove {name}',
  REQUEST_TO_SPEAK: 'Request to Speak',
  ROLE_PERMISSIONS_ADD_REACTIONS_DESCRIPTION:
    'Allows members to add new emoji reactions to a message. If this permission is disabled, members can still react using any existing reactions on a message.',
  ROLE_PERMISSIONS_ADD_REACTIONS_DESCRIPTION_CATEGORY:
    'Allows members to add new emoji reactions to a message in these channels. If this permission is disabled, members can still react using any existing reactions on a message.',
  ROLE_PERMISSIONS_ADD_REACTIONS_DESCRIPTION_TEXT:
    'Allows members to add new emoji reactions to a message in this channel. If this permission is disabled, members can still react using any existing reactions on a message.',
  ROLE_PERMISSIONS_ADD_REACTIONS_DESCRIPTION_TEXT_WITH_VOICE_CHANNEL_EFFECTS:
    'Allows members to add new emoji reactions to a message in this channel and send reactions in voice channels. If this permission is disabled, members can still react using any existing reactions on a message.',
  ROLE_PERMISSIONS_ADMINISTRATOR_DESCRIPTION:
    'Members with this permission will have every permission and will also bypass all channel specific permissions or restrictions (for example, these members would get access to all private channels). **This is a dangerous permission to grant**.',
  ROLE_PERMISSIONS_ATTACH_FILES_DESCRIPTION: 'Allows members to upload files or media in text channels.',
  ROLE_PERMISSIONS_ATTACH_FILES_DESCRIPTION_CATEGORY: 'Allows members to upload files or media in these channels.',
  ROLE_PERMISSIONS_ATTACH_FILES_DESCRIPTION_TEXT: 'Allows members to upload files or media in this channel.',
  ROLE_PERMISSIONS_BAN_MEMBERS_DESCRIPTION:
    'Allows members to permanently ban and delete the message history of other members from this server.',
  ROLE_PERMISSIONS_BYPASS_SLOWMODE_DESCRIPTION: 'Allows members to send messages without being affected by slowmode.',
  ROLE_PERMISSIONS_BYPASS_SLOWMODE_DESCRIPTION_CATEGORY:
    'Allows members to send messages in these channels without being affected by slowmode.',
  ROLE_PERMISSIONS_BYPASS_SLOWMODE_DESCRIPTION_TEXT:
    'Allows members to send messages in this channel without being affected by slowmode.',
  ROLE_PERMISSIONS_CHANGE_NICKNAME_DESCRIPTION:
    'Allows members to change their own nickname, a custom name for just this server.',
  ROLE_PERMISSIONS_CLEAR_PERMISSIONS: 'Clear permissions',
  ROLE_PERMISSIONS_CONNECT_DESCRIPTION: 'Allows members to join voice channels and hear others.',
  ROLE_PERMISSIONS_CONNECT_DESCRIPTION_CATEGORY: 'Allows members to join these voice channels and hear others.',
  ROLE_PERMISSIONS_CONNECT_DESCRIPTION_CATEGORY_EVERYONE:
    'Allows members to join these voice channels and hear others. Disabling this and the View Channel permissions for @everyone will make these channels private.',
  ROLE_PERMISSIONS_CONNECT_DESCRIPTION_STAGE: 'Allow members to join this Stage channel as the audience.',
  ROLE_PERMISSIONS_CONNECT_DESCRIPTION_STAGE_EVERYONE:
    'Allow members to join this Stage channel as the audience. Disabling this and the View Channel permissions for @everyone will make this channel private.',
  ROLE_PERMISSIONS_CONNECT_DESCRIPTION_VOICE: 'Allows members to join this voice channel and hear others.',
  ROLE_PERMISSIONS_CONNECT_DESCRIPTION_VOICE_EVERYONE:
    'Allows members to join this voice channel and hear others. Disabling this and the View Channel permissions for @everyone will make this channel private.',
  ROLE_PERMISSIONS_CREATE_EVENTS_DESCRIPTION: 'Allows members to create events.',
  ROLE_PERMISSIONS_CREATE_EVENTS_DESCRIPTION_CATEGORY: 'Allows members to create events in these channels.',
  ROLE_PERMISSIONS_CREATE_EVENTS_DESCRIPTION_CHANNEL: 'Allows members to create events in this channel.',
  ROLE_PERMISSIONS_CREATE_EXPRESSIONS_DESCRIPTION:
    'Allows members to add custom emoji, stickers, and sounds in this server.',
  ROLE_PERMISSIONS_CREATE_INSTANT_INVITE_DESCRIPTION: 'Allows members to invite new people to this server.',
  ROLE_PERMISSIONS_CREATE_INSTANT_INVITE_DESCRIPTION_CATEGORY:
    'Allows members to invite new people to this server via a direct invite link to these channels.',
  ROLE_PERMISSIONS_CREATE_INSTANT_INVITE_DESCRIPTION_TEXT:
    'Allows members to invite new people to this server via a direct invite link to this channel.',
  ROLE_PERMISSIONS_CREATE_INSTANT_INVITE_DESCRIPTION_VOICE:
    'Allows members to invite new people to this server via a direct invite link to this channel. The recipient will automatically join the voice channel if they have permission to connect.',
  ROLE_PERMISSIONS_CREATE_PRIVATE_THREADS_DESCRIPTION: 'Allow members to create invite-only threads.',
  ROLE_PERMISSIONS_CREATE_PRIVATE_THREADS_DESCRIPTION_CATEGORY:
    'Allow members to create invite-only threads in these channels.',
  ROLE_PERMISSIONS_CREATE_PRIVATE_THREADS_DESCRIPTION_TEXT:
    'Allow members to create invite-only threads in this channel.',
  ROLE_PERMISSIONS_CREATE_PUBLIC_THREADS_DESCRIPTION:
    'Allow members to create threads that everyone in a channel can view.',
  ROLE_PERMISSIONS_CREATE_PUBLIC_THREADS_DESCRIPTION_CATEGORY:
    'Allow members to create threads that everyone in these channels can view.',
  ROLE_PERMISSIONS_CREATE_PUBLIC_THREADS_DESCRIPTION_TEXT:
    'Allow members to create threads that everyone in this channel can view.',
  ROLE_PERMISSIONS_DEAFEN_MEMBERS_DESCRIPTION:
    'Allows members to deafen other members in voice channels, which means they won’t be able to speak or hear others.',
  ROLE_PERMISSIONS_DEAFEN_MEMBERS_DESCRIPTION_CATEGORY:
    'Allows members to deafen other members in these voice channels, which means they won’t be able to speak or hear others.',
  ROLE_PERMISSIONS_DEAFEN_MEMBERS_DESCRIPTION_VOICE:
    'Allows members to deafen other members in this voice channel, which means they won’t be able to speak or hear others.',
  ROLE_PERMISSIONS_EMBED_LINKS_DESCRIPTION:
    'Allows links that members share to show embedded content in text channels.',
  ROLE_PERMISSIONS_EMBED_LINKS_DESCRIPTION_CATEGORY:
    'Allows links that members share to show embedded content in these channels.',
  ROLE_PERMISSIONS_EMBED_LINKS_DESCRIPTION_TEXT:
    'Allows links that members share to show embedded content in this channel.',
  ROLE_PERMISSIONS_EMPTY_TEXT: 'No permissions found',
  ROLE_PERMISSIONS_KICK_MEMBERS_AND_REVIEW_APPLICATION_DESCRIPTION:
    'Kick will remove other members from this server. Kicked members will be able to rejoin if they have another invite. If the server enables Member Requirements, this permission enables the ability to approve or reject members who request to join.',
  ROLE_PERMISSIONS_MANAGE_CHANNELS_DESCRIPTION: 'Allows members to create, edit, or delete channels.',
  ROLE_PERMISSIONS_MANAGE_CHANNEL_DESCRIPTION_CATEGORY:
    'Allows members to change these channels’ name, description, and text / voice settings. They can also delete these channels.',
  ROLE_PERMISSIONS_MANAGE_CHANNEL_DESCRIPTION_STAGE:
    '(Required for Stage moderator) Allow members to set a topic to start the Stage and enable or disable requests to speak. They can also delete the Stage channel.',
  ROLE_PERMISSIONS_MANAGE_CHANNEL_DESCRIPTION_TEXT:
    'Allows members to change this channel’s name, description, and text settings. They can also delete the channel.',
  ROLE_PERMISSIONS_MANAGE_CHANNEL_DESCRIPTION_VOICE:
    'Allows members to change this channel’s name, description, and voice settings. They can also delete the channel.',
  ROLE_PERMISSIONS_MANAGE_EVENTS_DESCRIPTION: 'Allows members to edit and cancel events.',
  ROLE_PERMISSIONS_MANAGE_EVENTS_DESCRIPTION_CATEGORY: 'Allows members to edit and cancel events in these channels.',
  ROLE_PERMISSIONS_MANAGE_EVENTS_DESCRIPTION_CHANNEL: 'Allows members to edit and cancel events in this channel.',
  ROLE_PERMISSIONS_MANAGE_EXPRESSIONS_DESCRIPTION:
    'Allows members to edit or remove custom emoji, stickers, and sounds in this server.',
  ROLE_PERMISSIONS_MANAGE_MESSAGES_DESCRIPTION:
    'Allows members to delete or remove embeds from messages by other members.',
  ROLE_PERMISSIONS_MANAGE_MESSAGES_DESCRIPTION_ANNOUNCEMENT:
    'Allows members to delete or remove embeds from messages by other members in this channel. They can also publish messages by other members to all servers that follow this [Announcement Channel]({articleURL}).',
  ROLE_PERMISSIONS_MANAGE_MESSAGES_DESCRIPTION_CATEGORY:
    'Allows members to delete or remove embeds from messages by other members in these channels.',
  ROLE_PERMISSIONS_MANAGE_MESSAGES_DESCRIPTION_TEXT:
    'Allows members to delete or remove embeds from messages by other members in this channel.',
  ROLE_PERMISSIONS_MANAGE_NICKNAMES_DESCRIPTION: 'Allows members to change the nicknames of other members.',
  ROLE_PERMISSIONS_MANAGE_OFFICIAL_MESSAGES: 'Manage Official Messages',
  ROLE_PERMISSIONS_MANAGE_OFFICIAL_MESSAGES_DESCRIPTION: 'Allows members to mark or unmark messages as official.',
  ROLE_PERMISSIONS_MANAGE_OFFICIAL_MESSAGES_DESCRIPTION_CATEGORY:
    'Allows members to mark or unmark messages as official in these channels.',
  ROLE_PERMISSIONS_MANAGE_OFFICIAL_MESSAGES_DESCRIPTION_TEXT:
    'Allows members to mark or unmark messages as official in this channel.',
  ROLE_PERMISSIONS_MANAGE_ROLES_DESCRIPTION:
    'Allows members to create new roles and edit or delete roles lower than their highest role. Also allows members to change permissions of individual channels that they have access to.',
  ROLE_PERMISSIONS_MANAGE_ROLES_DESCRIPTION_CATEGORY: 'Allows members to change these channels’ permissions.',
  ROLE_PERMISSIONS_MANAGE_ROLES_DESCRIPTION_CHANNEL: 'Allows members to change this channel’s permissions.',
  ROLE_PERMISSIONS_MANAGE_ROLES_DESCRIPTION_STAGE: "Allow members to change this channel's permissions.",
  ROLE_PERMISSIONS_MANAGE_SERVER_DESCRIPTION:
    "Allow members to change this server's name, switch regions, view all invites, add apps to this server and create and update AutoMod rules.",
  ROLE_PERMISSIONS_MANAGE_THREADS_AND_FORUMS_DESCRIPTION:
    'Allows members to rename, delete, close, and turn on slow mode for threads and posts. They can also view private threads.',
  ROLE_PERMISSIONS_MANAGE_THREADS_AND_FORUMS_DESCRIPTION_CATEGORY:
    'Allows members to rename, delete, close, and turn on slow mode for threads and posts in these channels. They can also view private threads.',
  ROLE_PERMISSIONS_MANAGE_THREADS_AND_FORUMS_DESCRIPTION_TEXT:
    'Allows members to rename, delete, close, and turn on slow mode for posts in this channel.',
  ROLE_PERMISSIONS_MANAGE_THREADS_DESCRIPTION_TEXT:
    'Allows members to rename, delete, close, and turn on slow mode for threads in this channel. They can also view private threads.',
  ROLE_PERMISSIONS_MANAGE_WEBHOOKS_DESCRIPTION:
    'Allows members to create, edit, or delete webhooks, which can post messages from other apps or sites into this server.',
  ROLE_PERMISSIONS_MANAGE_WEBHOOKS_DESCRIPTION_CATEGORY:
    'Allows members to create, edit, or delete webhooks in these channels, which can post messages from other apps or sites.',
  ROLE_PERMISSIONS_MANAGE_WEBHOOKS_DESCRIPTION_CHANNEL:
    'Allows members to create, edit, or delete webhooks in this channel, which can post messages from other apps or sites.',
  ROLE_PERMISSIONS_MENTION_EVERYONE_DESCRIPTION:
    'Allows members to use @everyone (everyone in the server) or @here (only online members in that channel). They can also @mention all roles, even if the role’s “Allow anyone to mention this role” permission is disabled.',
  ROLE_PERMISSIONS_MENTION_EVERYONE_DESCRIPTION_CATEGORY:
    'Allows members to use @everyone or @here (only online members) in these channels. They can also @mention all roles in these channels, even if the role’s “Allow anyone to mention this role” permission is disabled.',
  ROLE_PERMISSIONS_MENTION_EVERYONE_DESCRIPTION_STAGE:
    'Allow Stage Moderators with this role to notify @everyone when a Stage starts. This is the same permission as Mention @everyone, @here, and All Roles.',
  ROLE_PERMISSIONS_MENTION_EVERYONE_DESCRIPTION_TEXT:
    'Allows members to use @everyone or @here (only online members) in this channel. They can also @mention all roles in this channel, even if the role’s “Allow anyone to mention this role” permission is disabled.',
  ROLE_PERMISSIONS_MODERATE_MEMBER_DESCRIPTION:
    'When you put a user in timeout they will not be able to send messages in chat, reply within threads, react to messages, or speak in voice or Stage channels.',
  ROLE_PERMISSIONS_MOVE_MEMBERS_DESCRIPTION:
    'Allows members to disconnect or move other members between voice channels that the member with this permission has access to.',
  ROLE_PERMISSIONS_MOVE_MEMBERS_DESCRIPTION_CATEGORY:
    'Allows members to disconnect other members from these channels. They will also be able to move somebody into other channels that they have this permission in.',
  ROLE_PERMISSIONS_MOVE_MEMBERS_DESCRIPTION_STAGE:
    '(Required for Stage moderator) Allow members to force others to disconnect from this channel.',
  ROLE_PERMISSIONS_MOVE_MEMBERS_DESCRIPTION_VOICE:
    'Allows members to disconnect other members from this channel. They will also be able to move somebody into other channels that they have this permission in.',
  ROLE_PERMISSIONS_MUTE_MEMBERS_DESCRIPTION: 'Allows members to mute other members in voice channels for everyone.',
  ROLE_PERMISSIONS_MUTE_MEMBERS_DESCRIPTION_CATEGORY:
    'Allows members to mute other members in these voice channels for everyone.',
  ROLE_PERMISSIONS_MUTE_MEMBERS_DESCRIPTION_STAGE:
    '(Required for Stage moderator) Allow members to add or remove Speakers.',
  ROLE_PERMISSIONS_MUTE_MEMBERS_DESCRIPTION_VOICE:
    'Allows members to mute other members in this voice channel for everyone.',
  ROLE_PERMISSIONS_PIN_MESSAGES_DESCRIPTION: 'Allows members to pin or unpin any message.',
  ROLE_PERMISSIONS_PIN_MESSAGES_DESCRIPTION_CATEGORY: 'Allows members to pin or unpin any message in these channels.',
  ROLE_PERMISSIONS_PIN_MESSAGES_DESCRIPTION_TEXT: 'Allows members to pin or unpin any message in this channel.',
  ROLE_PERMISSIONS_PRIORITY_SPEAKER_DESCRIPTION_APP:
    'Allows members to be more easily heard in voice channels. When activated, the volume of others without this permission will be automatically lowered. Priority Speaker is activated by using the **[{keybind}]({onClick})** keybind.',
  ROLE_PERMISSIONS_PRIORITY_SPEAKER_DESCRIPTION_CATEGORY:
    'Allows members to be more easily heard in these voice channels. When activated, the volume of others without this permission will be automatically lowered. Priority Speaker is activated by using the **[{keybind}](onClick)** keybind.',
  ROLE_PERMISSIONS_PRIORITY_SPEAKER_DESCRIPTION_VOICE:
    'Allows members to be more easily heard in this voice channel. When activated, the volume of others without this permission will be automatically lowered. Priority Speaker is activated by using the **[{keybind}](onClick)** keybind.',
  ROLE_PERMISSIONS_READ_MESSAGE_HISTORY_DESCRIPTION:
    'Allows members to read previous messages sent in channels. If this permission is disabled, members only see messages sent when they are online. This does not fully apply to threads and forum posts.',
  ROLE_PERMISSIONS_READ_MESSAGE_HISTORY_DESCRIPTION_CATEGORY:
    'Allows members to read previous messages sent in these channels. If this permission is disabled, members only see messages sent when they are online.',
  ROLE_PERMISSIONS_READ_MESSAGE_HISTORY_DESCRIPTION_FORUM_CHANNEL:
    'Allows members to read previous messages and posts created in this channel. If this permission is disabled, members only see messages and posts created when they are online.',
  ROLE_PERMISSIONS_READ_MESSAGE_HISTORY_DESCRIPTION_TEXT:
    'Allows members to read previous messages sent in this channel. If this permission is disabled, members only see messages sent when they are online.',
  ROLE_PERMISSIONS_READ_MESSAGE_HISTORY_WITH_TIV_DESCRIPTION_TEXT_DISABLED:
    'Allows members to read previous messages sent in this channel. If this permission is disabled, members only see messages sent when they are online. \n $[We recommend you keep this permission enabled.](warningHook) \n Keeping Read Message History enabled gives your members context in ongoing conversations so that they can participate, leading to a more engaged community. Members can also refer back to previously shared links and memes.',
  ROLE_PERMISSIONS_REQUEST_TO_SPEAK_DESCRIPTION:
    'Allow requests to speak in Stage channels. Stage moderators manually approve or deny each request.',
  ROLE_PERMISSIONS_REQUEST_TO_SPEAK_DESCRIPTION_CATEGORY:
    'Allow requests to speak in these Stage channels. Stage moderators manually approve or deny each request.',
  ROLE_PERMISSIONS_REQUEST_TO_SPEAK_DESCRIPTION_STAGE:
    'Allow requests to speak in this Stage channel. Stage moderators manually approve or deny each request.',
  ROLE_PERMISSIONS_SEARCH_PLACEHOLDER: 'Search permissions',
  ROLE_PERMISSIONS_SEARCH_RESULTS_COUNT:
    '{count, plural, =0 {No permissions found} one {# permission found} other {# permissions found}}',
  ROLE_PERMISSIONS_SECTION_ADVANCED: 'Advanced Permissions',
  ROLE_PERMISSIONS_SECTION_APPS: 'Apps Permissions',
  ROLE_PERMISSIONS_SECTION_FORUMS: 'Forum Channel Permissions',
  ROLE_PERMISSIONS_SECTION_FORUMS_DESCRIPTION:
    'Automated moderation makes monitoring forums easier. [Enable](setUpAutomod)',
  ROLE_PERMISSIONS_SECTION_GENERAL_CATEGORY: 'General Category Permissions',
  ROLE_PERMISSIONS_SECTION_GENERAL_CHANNEL: 'General Channel Permissions',
  ROLE_PERMISSIONS_SECTION_GENERAL_GUILD: 'General Server Permissions',
  ROLE_PERMISSIONS_SECTION_GUILD_EVENTS: 'Events Permissions',
  ROLE_PERMISSIONS_SECTION_MEDIA_CHANNEL: 'Media Channel Permissions',
  ROLE_PERMISSIONS_SECTION_MEDIA_CHANNEL_DESCRIPTION:
    'Automated moderation makes monitoring media channels easier. [Enable](setUpAutomod)',
  ROLE_PERMISSIONS_SECTION_MEMBERSHIP: 'Membership Permissions',
  ROLE_PERMISSIONS_SECTION_STAGE: 'Stage Channel Permissions',
  ROLE_PERMISSIONS_SECTION_TEXT: 'Text Channel Permissions',
  ROLE_PERMISSIONS_SECTION_VOICE: 'Voice Channel Permissions',
  ROLE_PERMISSIONS_SECTION_VOICE_CHAT: 'Voice Channel Chat Permissions',
  ROLE_PERMISSIONS_SECTION_VOICE_CHAT_DESCRIPTION:
    'Automated moderation makes monitoring text chat in voice channels easier. [Enable AutoMod](setUpAutomod)',
  ROLE_PERMISSIONS_SEND_MESSAGES_DESCRIPTION_ANNOUNCEMENT:
    'Allows members to publish their own messages to all servers following this [Announcement Channel]({articleURL}).',
  ROLE_PERMISSIONS_SEND_MESSAGES_DESCRIPTION_TEXT: 'Allows members to send messages in this channel.',
  ROLE_PERMISSIONS_SEND_MESSAGES_IN_THREADS_AND_FORUM_POSTS_DESCRIPTION:
    'Allow members to send messages in threads and in posts on forum channels.',
  ROLE_PERMISSIONS_SEND_MESSAGES_IN_THREADS_AND_FORUM_POSTS_DESCRIPTION_CATEGORY:
    'Allow members to send messages in threads and posts under these channels.',
  ROLE_PERMISSIONS_SEND_MESSAGES_IN_THREADS_AND_FORUM_POSTS_DESCRIPTION_TEXT:
    'Allow members to send messages in threads and posts under this channel.',
  ROLE_PERMISSIONS_SEND_MESSAGES_IN_THREADS_DESCRIPTION_TEXT:
    'Allow members to send messages in threads under this channel.',
  ROLE_PERMISSIONS_SEND_MESSAGES_WITH_FORUMS_DESCRIPTION:
    'Allow members to send messages in text channels and create posts in forum channels.',
  ROLE_PERMISSIONS_SEND_MESSAGES_WITH_FORUMS_DESCRIPTION_CATEGORY:
    'Allow members to send messages and create posts in these channels.',
  ROLE_PERMISSIONS_SEND_MESSAGES_WITH_FORUMS_DESCRIPTION_TEXT: 'Allow members to create posts in this channel.',
  ROLE_PERMISSIONS_SEND_MESSAGES_WITH_FORUMS_DESCRIPTION_TEXT_DISABLED:
    'Allow members to create posts in this channel. \n $[We recommend you keep this permission enabled.](warningHook) \n Communities that let all members post have more success keeping their servers active and engaging members.',
  ROLE_PERMISSIONS_SEND_MESSAGES_WITH_TIV_DESCRIPTION_TEXT_DISABLED:
    "Allows members to send messages in this channel. \n $[We recommend you keep this permission enabled.](warningHook) \n Keeping Send Messages enabled allows your members to participate in conversations when they're unable to speak, either because of their environment or comfort level.",
  ROLE_PERMISSIONS_SEND_POLLS: 'Create Polls',
  ROLE_PERMISSIONS_SEND_POLLS_DESCRIPTION_CATEGORY: 'Allows members to create polls in these channels.',
  ROLE_PERMISSIONS_SEND_POLLS_DESCRIPTION_GUILD: 'Allows members to create polls.',
  ROLE_PERMISSIONS_SEND_POLLS_DESCRIPTION_TEXT: 'Allows members to create polls in this channel.',
  ROLE_PERMISSIONS_SEND_TTS_MESSAGES: 'Send Text-to-Speech Messages',
  ROLE_PERMISSIONS_SEND_TTS_MESSAGES_DESCRIPTION:
    'Allows members to send text-to-speech messages by starting a message with /tts. These messages can be heard by anyone focused on the channel.',
  ROLE_PERMISSIONS_SEND_TTS_MESSAGES_DESCRIPTION_CATEGORY:
    'Allows members to send text-to-speech messages in these channels by starting a message with /tts. These messages can be heard by anyone focused on that channel.',
  ROLE_PERMISSIONS_SEND_TTS_MESSAGES_DESCRIPTION_TEXT:
    'Allows members to send text-to-speech messages in this channel by starting a message with /tts. These messages can be heard by anyone focused on this channel.',
  ROLE_PERMISSIONS_SEND_VOICE_MESSAGE: 'Send Voice Messages',
  ROLE_PERMISSIONS_SEND_VOICE_MESSAGES_DESCRIPTION_CATEGORY:
    'Allows members to send voice messages in these channels. Requires the "Attach Files" permission as well.',
  ROLE_PERMISSIONS_SEND_VOICE_MESSAGES_DESCRIPTION_TEXT:
    'Allows members to send voice messages in this channel. Requires the "Attach Files" permission as well.',
  ROLE_PERMISSIONS_SEND_VOICE_MESSAGE_GUILD_DESCRIPTION: 'Allows members to send voice messages.',
  ROLE_PERMISSIONS_SPEAK_DESCRIPTION:
    'Allows members to talk in voice channels. If this permission is disabled, members are default muted until somebody with the “Mute Members” permission un-mutes them.',
  ROLE_PERMISSIONS_SPEAK_DESCRIPTION_CATEGORY:
    'Allows members to talk in these voice channels. If this permission is disabled, members are default muted until somebody with the “Mute Members” permission un-mutes them.',
  ROLE_PERMISSIONS_SPEAK_DESCRIPTION_STAGE: 'Allow members to be Speakers in this channel.',
  ROLE_PERMISSIONS_SPEAK_DESCRIPTION_VOICE:
    'Allows members to talk in this voice channel. If this permission is disabled, members are default muted until somebody with the “Mute Members” permission un-mutes them.',
  ROLE_PERMISSIONS_STREAM_DESCRIPTION:
    'Allows members to share their video, screen share, or stream a game in this server.',
  ROLE_PERMISSIONS_STREAM_DESCRIPTION_CATEGORY:
    'Allows members to share their video, screen share, or stream a game in these voice channels.',
  ROLE_PERMISSIONS_STREAM_DESCRIPTION_STAGE:
    'Allows speakers to share their video, screen share, or stream a game in this Stage channel.',
  ROLE_PERMISSIONS_STREAM_DESCRIPTION_VOICE:
    'Allows members to share their video, screen share, or stream a game in this voice channel.',
  ROLE_PERMISSIONS_USE_APPLICATION_COMMANDS: 'Use Application Commands',
  ROLE_PERMISSIONS_USE_APPLICATION_COMMANDS_DESCRIPTION_CATEGORY:
    'Allows members to use commands from applications in these channels, including slash commands and context menu commands.',
  ROLE_PERMISSIONS_USE_APPLICATION_COMMANDS_DESCRIPTION_TEXT:
    'Allows members to use commands from applications in this channel, including slash commands and context menu commands.',
  ROLE_PERMISSIONS_USE_APPLICATION_COMMANDS_GUILD_DESCRIPTION:
    'Allows members to use commands from applications, including slash commands and context menu commands.',
  ROLE_PERMISSIONS_USE_EMBEDDED_ACTIVITIES_DESCRIPTION: 'Allows members to use Activities.',
  ROLE_PERMISSIONS_USE_EMBEDDED_ACTIVITIES_DESCRIPTION_CATEGORY: 'Allows members to use Activities in these channels.',
  ROLE_PERMISSIONS_USE_EMBEDDED_ACTIVITIES_DESCRIPTION_CHANNEL: 'Allows members to use Activities in this channel.',
  ROLE_PERMISSIONS_USE_EMBEDDED_ACTIVITIES_DESCRIPTION_THREADS:
    "Allows members to use Activities in this channel's threads.",
  ROLE_PERMISSIONS_USE_EXTERNAL_APPS: 'Use External Apps',
  ROLE_PERMISSIONS_USE_EXTERNAL_APPS_DESCRIPTION_CATEGORY:
    'Allows apps that members have added to their account to post messages in these channels. When disabled, the messages will be private.',
  ROLE_PERMISSIONS_USE_EXTERNAL_APPS_DESCRIPTION_CHANNEL:
    'Allows apps that members have added to their account to post messages in this channel. When disabled, the messages will be private.',
  ROLE_PERMISSIONS_USE_EXTERNAL_APPS_DESCRIPTION_THREADS:
    "Allows members to use External Apps in this channel's threads.",
  ROLE_PERMISSIONS_USE_EXTERNAL_APPS_GUILD_DESCRIPTION:
    'Allows apps that members have added to their account to post messages. When disabled, the messages will be private.',
  ROLE_PERMISSIONS_USE_EXTERNAL_EMOJIS: 'Use External Emoji',
  ROLE_PERMISSIONS_USE_EXTERNAL_EMOJIS_DESCRIPTION:
    'Allows members to use emoji from other servers, if they’re a Discord Nitro member.',
  ROLE_PERMISSIONS_USE_EXTERNAL_EMOJIS_DESCRIPTION_CATEGORY:
    'Allows members to use emoji from other servers in these channels, if they’re a Discord Nitro member.',
  ROLE_PERMISSIONS_USE_EXTERNAL_EMOJIS_DESCRIPTION_TEXT:
    'Allows members to use emoji from other servers in this channel, if they’re a Discord Nitro member.',
  ROLE_PERMISSIONS_USE_EXTERNAL_SOUNDS_DESCRIPTION:
    "Allows members to use sounds from other servers, if they're a Discord Nitro member.",
  ROLE_PERMISSIONS_USE_EXTERNAL_STICKERS: 'Use External Stickers',
  ROLE_PERMISSIONS_USE_EXTERNAL_STICKERS_DESCRIPTION:
    'Allows members to use stickers from other servers, if they’re a Discord Nitro member.',
  ROLE_PERMISSIONS_USE_EXTERNAL_STICKERS_DESCRIPTION_CATEGORY:
    'Allows members to use stickers from other servers in these channels, if they’re a Discord Nitro member.',
  ROLE_PERMISSIONS_USE_EXTERNAL_STICKERS_DESCRIPTION_TEXT:
    'Allows members to use stickers from other servers in this channel, if they’re a Discord Nitro member.',
  ROLE_PERMISSIONS_USE_SOUNDBOARD_DESCRIPTION_CATEGORY:
    'Allows members to send sounds from server soundboard in these voice channels. [Learn more.]({helpCenterArticle})',
  ROLE_PERMISSIONS_USE_SOUNDBOARD_DESCRIPTION_LEARN_MORE:
    'Allows members to send sounds from server soundboard. [Learn more.]({helpCenterArticle})',
  ROLE_PERMISSIONS_USE_SOUNDBOARD_DESCRIPTION_VOICE:
    'Allows members to send sounds from server soundboard in this voice channel.  [Learn more.]({helpCenterArticle})',
  ROLE_PERMISSIONS_USE_VAD_DESCRIPTION:
    'Allows members to speak in voice channels by simply talking. If this permission is disabled, members are required to use Push-to-talk. Good for controlling background noise or noisy members.',
  ROLE_PERMISSIONS_USE_VAD_DESCRIPTION_CATEGORY:
    'Allows members to speak in these voice channels by simply talking. If this permission is disabled, members are required to use Push-to-talk. Good for controlling background noise or noisy members.',
  ROLE_PERMISSIONS_USE_VAD_DESCRIPTION_STAGE:
    'Allow Speaker voices to be heard automatically when they start talking. If this permission is disabled, Speakers will be required to use Push to Talk.',
  ROLE_PERMISSIONS_USE_VAD_DESCRIPTION_VOICE:
    'Allows members to speak in this voice channel by simply talking. If this permission is disabled, members are required to use Push-to-talk. Good for controlling background noise or noisy members.',
  ROLE_PERMISSIONS_VIEW_AUDIT_LOG_DESCRIPTION:
    'Allows members to view a record of who made which changes in this server.',
  ROLE_PERMISSIONS_VIEW_CHANNEL: 'View Channels',
  ROLE_PERMISSIONS_VIEW_CHANNEL_DESCRIPTION: 'Allows members to view channels by default (excluding private channels).',
  ROLE_PERMISSIONS_VIEW_CHANNEL_DESCRIPTION_CATEGORY: 'Allows members to view these channels by default.',
  ROLE_PERMISSIONS_VIEW_CHANNEL_DESCRIPTION_CATEGORY_EVERYONE:
    'Allows members to view these channels by default. Disabling this for @everyone will make text channels private. Disabling this and the Connect permission for @everyone will make voice channels private.',
  ROLE_PERMISSIONS_VIEW_CHANNEL_DESCRIPTION_CHANNEL: 'Allows members to view this channel by default.',
  ROLE_PERMISSIONS_VIEW_CHANNEL_DESCRIPTION_TEXT_EVERYONE:
    'Allows members to view this channel by default. Disabling this for @everyone will make this channel private.',
  ROLE_PERMISSIONS_VIEW_CHANNEL_DESCRIPTION_VOICE_EVERYONE:
    'Allows members to view this channel by default. Disabling this and the Connect permission for @everyone will make this channel private.',
  ROLE_PERMISSIONS_VIEW_CREATOR_MONETIZATION_ANALYTICS_DESCRIPTION:
    'Allows members to view Server Subscription Insights, which shows data on revenue, subscribers, and free trials.',
  ROLE_PERMISSIONS_VIEW_GUILD_ANALYTICS_DESCRIPTION:
    'Allows members to view Server Insights, which shows data on community growth, engagement, and more. This will allow them to see certain data about channel activity, even for channels they cannot access.',
  SCOPE_ACTIVITIES_INVITES_WRITE: 'Send activity invites',
  SCOPE_ACTIVITIES_READ: 'Access your Active Now activities',
  SCOPE_ACTIVITIES_WRITE: 'Update your current activity',
  SCOPE_APPLICATIONS_BUILDS_READ: 'Read build information',
  SCOPE_APPLICATIONS_BUILDS_UPLOAD: 'Upload and manage builds',
  SCOPE_APPLICATIONS_COMMANDS: 'Create commands',
  SCOPE_APPLICATIONS_COMMANDS_DIRECT_MESSAGES: 'Send you direct messages',
  SCOPE_APPLICATIONS_COMMANDS_PERMISSIONS_UPDATE: 'Manage access to its commands in a server',
  SCOPE_APPLICATIONS_COMMANDS_UPDATE: 'Update commands',
  SCOPE_APPLICATIONS_ENTITLEMENTS: 'Manage entitlements',
  SCOPE_APPLICATIONS_STORE_UPDATE: 'Manage store SKUs, listings, and assets',
  SCOPE_APPLICATION_IDENTITIES_WRITE: 'Update your profile on Discord with your application activity',
  SCOPE_BOT: 'Add a bot to a server',
  SCOPE_CONNECTIONS: 'Access your third-party connections',
  SCOPE_DM_CHANNELS_MESSAGES_READ: 'Read your direct messages',
  SCOPE_DM_CHANNELS_MESSAGES_SEARCH: 'Search your direct messages',
  SCOPE_DM_CHANNELS_MESSAGES_WRITE: 'Send messages in your DMs',
  SCOPE_DM_CHANNELS_READ: 'See information about the DMs and GDMs you are in',
  SCOPE_EMAIL: 'Access your email address',
  SCOPE_GATEWAY_CONNECT: 'Start a gateway session on your behalf',
  SCOPE_GDM_JOIN: 'Join group DMs for you',
  SCOPE_GUILDS: "Know what servers you're in",
  SCOPE_GUILDS_CHANNELS_MESSAGES_READ: 'Read messages in your servers',
  SCOPE_GUILDS_CHANNELS_READ:
    'Read the channel list for servers you belong to and some channel info (name, type, sort order, etc...)',
  SCOPE_GUILDS_JOIN: 'Join servers for you',
  SCOPE_GUILDS_MEMBERS_READ: 'Read your member info (nickname, avatar, roles, etc...) for servers you belong to',
  SCOPE_GUILDS_MESSAGES_SEARCH: 'Search messages in your servers',
  SCOPE_IDENTIFY: 'Access your username, avatar, and banner',
  SCOPE_IDENTIFY_PREMIUM: 'Access your Nitro status',
  SCOPE_MANAGED_PLATFORM_APPLICATION_IDENTITIES_WRITE: 'Update your profile on Discord with your application activity',
  SCOPE_MENTIONS_READ: 'Read messages that mention you',
  SCOPE_MESSAGES_READ: 'Read all messages',
  SCOPE_OPENID: 'Access your profile information',
  SCOPE_ORBS_ARCADE_PLAY: 'Spend your Orbs',
  SCOPE_PAYMENT_SOURCES_COUNTRY_CODE:
    'See the country associated with your Discord payment method (if you make a purchase)',
  SCOPE_PRESENCES_READ: 'See who is online',
  SCOPE_PRESENCES_WRITE: 'Set your online status and current activity',
  SCOPE_RELATIONSHIPS_READ: 'See your friends, pending friend requests, and blocked users',
  SCOPE_RELATIONSHIPS_WRITE: 'Manage your friends and blocked users',
  SCOPE_ROLE_CONNECTIONS_WRITE: 'Update your connection and metadata for this application',
  SCOPE_RPC: 'Interface with your Discord client',
  SCOPE_RPC_ACTIVITIES_WRITE: 'Set your current activity',
  SCOPE_RPC_NOTIFICATIONS_READ: 'Listen to notifications over your Discord client',
  SCOPE_RPC_SCREENSHARE_READ: 'Read your screenshare state',
  SCOPE_RPC_SCREENSHARE_WRITE: 'Alter your screenshare settings and start screenshare',
  SCOPE_RPC_VIDEO_READ: 'Read your video state',
  SCOPE_RPC_VIDEO_WRITE: 'Alter your video settings and start video',
  SCOPE_RPC_VOICE_READ: 'Read your voice settings and listen for voice events',
  SCOPE_RPC_VOICE_WRITE: 'Alter your voice settings and use soundboard',
  SCOPE_SOCIAL_LAYER_ACTIVITY: 'Update your activity status on Discord',
  SCOPE_SOCIAL_LAYER_FRIENDS_MANAGE: 'Manage your Discord friends list and blocked users',
  SCOPE_SOCIAL_LAYER_FRIENDS_READ: 'Access your Friends list and their online status',
  SCOPE_SOCIAL_LAYER_GAME_INVITES: 'Send and receive game invites',
  SCOPE_SOCIAL_LAYER_GUILDS: 'Access your server and channel membership details',
  SCOPE_SOCIAL_LAYER_MESSAGES: 'Send and receive messages from Discord',
  SCOPE_VOICE: 'Connect to voice on your behalf and see others who are in any voice channel or call',
  SCOPE_VOICE_GUILDS_MEMBERS_READ: 'Read member info (nickname, avatar, roles, etc...) for servers you belong to',
  SEND_MESSAGES: 'Send Messages',
  SEND_MESSAGES_AND_CREATE_FORUM_POSTS: 'Send Messages and Create Posts',
  SEND_MESSAGES_IN_FORUM_POSTS: 'Send Messages in Posts',
  SEND_MESSAGES_IN_THREADS: 'Send Messages in Threads',
  SEND_MESSAGES_IN_THREADS_AND_FORUM_POSTS: 'Send Messages in Threads and Posts',
  SPEAK: 'Speak',
  USE_EMBEDDED_ACTIVITIES: 'Use Activities',
  USE_EXTERNAL_APPS: 'Use External Apps',
  USE_EXTERNAL_SOUNDS: 'Use External Sounds',
  USE_SOUNDBOARD: 'Use Soundboard',
  USE_VAD: 'Use Voice Activity',
  VIDEO: 'Video',
  VIEW_AUDIT_LOG: 'View Audit Log',
  VIEW_CHANNEL: 'View Channel',
  VIEW_CREATOR_MONETIZATION_ANALYTICS: 'View Server Subscription Insights',
  VIEW_GUILD_ANALYTICS: 'View Server Insights',
  VOICE_CHANNEL_STATUS_PERMISSION_DESCRIPTION: 'Allows members to create and edit voice channel status.',
  VOICE_CHANNEL_STATUS_PERMISSION_TITLE: 'Set Voice Channel Status',
});
