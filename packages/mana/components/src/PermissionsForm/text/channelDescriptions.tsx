import type { ReactNode } from 'react';
import { Anchor } from '../../Anchor';

export type WarningHook = (content: ReactNode, key: string) => ReactNode;

/** What the permissions of a channel do. They're other texts for categories, voice channels and so on. */
export const CHANNEL_PERMISSION_DESCRIPTIONS = {
  ROLE_PERMISSIONS_PRIORITY_SPEAKER_DESCRIPTION_CATEGORY: (onClick?: () => void): ReactNode => (
    <>
      {
        'Allows members to be more easily heard in these voice channels. When activated, the volume of others without this permission will be automatically lowered. Priority Speaker is activated by using the '
      }
      <strong>
        <Anchor onClick={onClick}>{'Push to Talk (Priority)'}</Anchor>
      </strong>
      {' keybind.'}
    </>
  ),
  ROLE_PERMISSIONS_PRIORITY_SPEAKER_DESCRIPTION_VOICE: (onClick?: () => void): ReactNode => (
    <>
      {
        'Allows members to be more easily heard in this voice channel. When activated, the volume of others without this permission will be automatically lowered. Priority Speaker is activated by using the '
      }
      <strong>
        <Anchor onClick={onClick}>{'Push to Talk (Priority)'}</Anchor>
      </strong>
      {' keybind.'}
    </>
  ),
  ROLE_PERMISSIONS_SEND_MESSAGES_WITH_FORUMS_DESCRIPTION_TEXT_DISABLED: (warningHook: WarningHook): ReactNode => (
    <>
      {'Allow members to create posts in this channel.\n'}
      {warningHook('We recommend you keep this permission enabled.', 'warning')}
      {'\nCommunities that let all members post have more success keeping their servers active and engaging members.'}
    </>
  ),
  ROLE_PERMISSIONS_SEND_MESSAGES_WITH_TIV_DESCRIPTION_TEXT_DISABLED: (warningHook: WarningHook): ReactNode => (
    <>
      {'Allows members to send messages in this channel.\n'}
      {warningHook('We recommend you keep this permission enabled.', 'warning')}
      {
        "\nKeeping Send Messages enabled allows your members to participate in conversations when they're unable to speak, either because of their environment or comfort level."
      }
    </>
  ),
  ROLE_PERMISSIONS_READ_MESSAGE_HISTORY_WITH_TIV_DESCRIPTION_TEXT_DISABLED: (warningHook: WarningHook): ReactNode => (
    <>
      {
        'Allows members to read previous messages sent in this channel. If this permission is disabled, members only see messages sent when they are online.\n'
      }
      {warningHook('We recommend you keep this permission enabled.', 'warning')}
      {
        '\nKeeping Read Message History enabled gives your members context in ongoing conversations so that they can participate, leading to a more engaged community. Members can also refer back to previously shared links and memes.'
      }
    </>
  ),
  ROLE_PERMISSIONS_SEND_MESSAGES_DESCRIPTION_ANNOUNCEMENT: (articleURL: string): ReactNode => (
    <>
      {'Allows members to publish their own messages to all servers following this '}
      <Anchor href={articleURL}>{'Announcement Channel'}</Anchor>
      {'.'}
    </>
  ),
  ROLE_PERMISSIONS_MANAGE_MESSAGES_DESCRIPTION_ANNOUNCEMENT: (articleURL: string): ReactNode => (
    <>
      {
        'Allows members to delete or remove embeds from messages by other members in this channel. They can also publish messages by other members to all servers that follow this '
      }
      <Anchor href={articleURL}>{'Announcement Channel'}</Anchor>
      {'.'}
    </>
  ),
  ROLE_PERMISSIONS_USE_SOUNDBOARD_DESCRIPTION_CATEGORY: (helpCenterArticle: string): ReactNode => (
    <>
      {'Allows members to send sounds from server soundboard in these voice channels. '}
      <Anchor href={helpCenterArticle}>{'Learn more.'}</Anchor>
    </>
  ),
  ROLE_PERMISSIONS_USE_SOUNDBOARD_DESCRIPTION_VOICE: (helpCenterArticle: string): ReactNode => (
    <>
      {'Allows members to send sounds from server soundboard in this voice channel.  '}
      <Anchor href={helpCenterArticle}>{'Learn more.'}</Anchor>
    </>
  ),
  ROLE_PERMISSIONS_SECTION_VOICE_CHAT_DESCRIPTION: (setUpAutomod: () => void): ReactNode => (
    <>
      {'Automated moderation makes monitoring text chat in voice channels easier. '}
      <Anchor onClick={setUpAutomod}>{'Enable AutoMod'}</Anchor>
    </>
  ),
  ROLE_PERMISSIONS_SECTION_MEDIA_CHANNEL_DESCRIPTION: (setUpAutomod: () => void): ReactNode => (
    <>
      {'Automated moderation makes monitoring media channels easier. '}
      <Anchor onClick={setUpAutomod}>{'Enable'}</Anchor>
    </>
  ),
  ROLE_PERMISSIONS_SECTION_FORUMS_DESCRIPTION: (setUpAutomod: () => void): ReactNode => (
    <>
      {'Automated moderation makes monitoring forums easier. '}
      <Anchor onClick={setUpAutomod}>{'Enable'}</Anchor>
    </>
  ),
  ROLE_PERMISSIONS_VIEW_CHANNEL_DESCRIPTION_CATEGORY_EVERYONE:
    'Allows members to view these channels by default. Disabling this for @everyone will make text channels private. Disabling this and the Connect permission for @everyone will make voice channels private.',
  ROLE_PERMISSIONS_VIEW_CHANNEL_DESCRIPTION_VOICE_EVERYONE:
    'Allows members to view this channel by default. Disabling this and the Connect permission for @everyone will make this channel private.',
  ROLE_PERMISSIONS_VIEW_CHANNEL_DESCRIPTION_TEXT_EVERYONE:
    'Allows members to view this channel by default. Disabling this for @everyone will make this channel private.',
  ROLE_PERMISSIONS_VIEW_CHANNEL_DESCRIPTION_CATEGORY: 'Allows members to view these channels by default.',
  ROLE_PERMISSIONS_VIEW_CHANNEL_DESCRIPTION_CHANNEL: 'Allows members to view this channel by default.',
  ROLE_PERMISSIONS_MANAGE_CHANNEL_DESCRIPTION_CATEGORY:
    'Allows members to change these channels’ name, description, and text / voice settings. They can also delete these channels.',
  ROLE_PERMISSIONS_MANAGE_CHANNEL_DESCRIPTION_VOICE:
    'Allows members to change this channel’s name, description, and voice settings. They can also delete the channel.',
  ROLE_PERMISSIONS_MANAGE_CHANNEL_DESCRIPTION_STAGE:
    '(Required for Stage moderator) Allow members to set a topic to start the Stage and enable or disable requests to speak. They can also delete the Stage channel.',
  ROLE_PERMISSIONS_MANAGE_CHANNEL_DESCRIPTION_TEXT:
    'Allows members to change this channel’s name, description, and text settings. They can also delete the channel.',
  ROLE_PERMISSIONS_MANAGE_ROLES_DESCRIPTION_CATEGORY: 'Allows members to change these channels’ permissions.',
  ROLE_PERMISSIONS_MANAGE_ROLES_DESCRIPTION_STAGE: "Allow members to change this channel's permissions.",
  ROLE_PERMISSIONS_MANAGE_ROLES_DESCRIPTION_CHANNEL: 'Allows members to change this channel’s permissions.',
  ROLE_PERMISSIONS_MANAGE_WEBHOOKS_DESCRIPTION_CATEGORY:
    'Allows members to create, edit, or delete webhooks in these channels, which can post messages from other apps or sites.',
  ROLE_PERMISSIONS_MANAGE_WEBHOOKS_DESCRIPTION_CHANNEL:
    'Allows members to create, edit, or delete webhooks in this channel, which can post messages from other apps or sites.',
  ROLE_PERMISSIONS_CREATE_INSTANT_INVITE_DESCRIPTION_CATEGORY:
    'Allows members to invite new people to this server via a direct invite link to these channels.',
  ROLE_PERMISSIONS_CREATE_INSTANT_INVITE_DESCRIPTION_VOICE:
    'Allows members to invite new people to this server via a direct invite link to this channel. The recipient will automatically join the voice channel if they have permission to connect.',
  ROLE_PERMISSIONS_CREATE_INSTANT_INVITE_DESCRIPTION_TEXT:
    'Allows members to invite new people to this server via a direct invite link to this channel.',
  ROLE_PERMISSIONS_SEND_MESSAGES_WITH_FORUMS_DESCRIPTION_CATEGORY:
    'Allow members to send messages and create posts in these channels.',
  ROLE_PERMISSIONS_SEND_MESSAGES_WITH_FORUMS_DESCRIPTION_TEXT: 'Allow members to create posts in this channel.',
  ROLE_PERMISSIONS_SEND_MESSAGES_DESCRIPTION_TEXT: 'Allows members to send messages in this channel.',
  ROLE_PERMISSIONS_EMBED_LINKS_DESCRIPTION_CATEGORY:
    'Allows links that members share to show embedded content in these channels.',
  ROLE_PERMISSIONS_EMBED_LINKS_DESCRIPTION_TEXT:
    'Allows links that members share to show embedded content in this channel.',
  ROLE_PERMISSIONS_ATTACH_FILES_DESCRIPTION_CATEGORY: 'Allows members to upload files or media in these channels.',
  ROLE_PERMISSIONS_ATTACH_FILES_DESCRIPTION_TEXT: 'Allows members to upload files or media in this channel.',
  ROLE_PERMISSIONS_ADD_REACTIONS_DESCRIPTION_CATEGORY:
    'Allows members to add new emoji reactions to a message in these channels. If this permission is disabled, members can still react using any existing reactions on a message.',
  ROLE_PERMISSIONS_ADD_REACTIONS_DESCRIPTION_TEXT_WITH_VOICE_CHANNEL_EFFECTS:
    'Allows members to add new emoji reactions to a message in this channel and send reactions in voice channels. If this permission is disabled, members can still react using any existing reactions on a message.',
  ROLE_PERMISSIONS_ADD_REACTIONS_DESCRIPTION_TEXT:
    'Allows members to add new emoji reactions to a message in this channel. If this permission is disabled, members can still react using any existing reactions on a message.',
  ROLE_PERMISSIONS_USE_EXTERNAL_EMOJIS_DESCRIPTION_CATEGORY:
    'Allows members to use emoji from other servers in these channels, if they’re a Discord Nitro member.',
  ROLE_PERMISSIONS_USE_EXTERNAL_EMOJIS_DESCRIPTION_TEXT:
    'Allows members to use emoji from other servers in this channel, if they’re a Discord Nitro member.',
  ROLE_PERMISSIONS_USE_EXTERNAL_STICKERS_DESCRIPTION_CATEGORY:
    'Allows members to use stickers from other servers in these channels, if they’re a Discord Nitro member.',
  ROLE_PERMISSIONS_USE_EXTERNAL_STICKERS_DESCRIPTION_TEXT:
    'Allows members to use stickers from other servers in this channel, if they’re a Discord Nitro member.',
  ROLE_PERMISSIONS_MENTION_EVERYONE_DESCRIPTION_CATEGORY:
    'Allows members to use @everyone or @here (only online members) in these channels. They can also @mention all roles in these channels, even if the role’s “Allow anyone to mention this role” permission is disabled.',
  ROLE_PERMISSIONS_MENTION_EVERYONE_DESCRIPTION_STAGE:
    'Allow Stage Moderators with this role to notify @everyone when a Stage starts. This is the same permission as Mention @everyone, @here, and All Roles.',
  ROLE_PERMISSIONS_MENTION_EVERYONE_DESCRIPTION_TEXT:
    'Allows members to use @everyone or @here (only online members) in this channel. They can also @mention all roles in this channel, even if the role’s “Allow anyone to mention this role” permission is disabled.',
  ROLE_PERMISSIONS_MANAGE_MESSAGES_DESCRIPTION_CATEGORY:
    'Allows members to delete or remove embeds from messages by other members in these channels.',
  ROLE_PERMISSIONS_MANAGE_MESSAGES_DESCRIPTION_TEXT:
    'Allows members to delete or remove embeds from messages by other members in this channel.',
  ROLE_PERMISSIONS_PIN_MESSAGES_DESCRIPTION_CATEGORY: 'Allows members to pin or unpin any message in these channels.',
  ROLE_PERMISSIONS_PIN_MESSAGES_DESCRIPTION_TEXT: 'Allows members to pin or unpin any message in this channel.',
  ROLE_PERMISSIONS_BYPASS_SLOWMODE_DESCRIPTION_CATEGORY:
    'Allows members to send messages in these channels without being affected by slowmode.',
  ROLE_PERMISSIONS_BYPASS_SLOWMODE_DESCRIPTION_TEXT:
    'Allows members to send messages in this channel without being affected by slowmode.',
  ROLE_PERMISSIONS_MANAGE_OFFICIAL_MESSAGES_DESCRIPTION_CATEGORY:
    'Allows members to mark or unmark messages as official in these channels.',
  ROLE_PERMISSIONS_MANAGE_OFFICIAL_MESSAGES_DESCRIPTION_TEXT:
    'Allows members to mark or unmark messages as official in this channel.',
  ROLE_PERMISSIONS_READ_MESSAGE_HISTORY_DESCRIPTION_CATEGORY:
    'Allows members to read previous messages sent in these channels. If this permission is disabled, members only see messages sent when they are online.',
  ROLE_PERMISSIONS_READ_MESSAGE_HISTORY_DESCRIPTION_TEXT:
    'Allows members to read previous messages sent in this channel. If this permission is disabled, members only see messages sent when they are online.',
  ROLE_PERMISSIONS_READ_MESSAGE_HISTORY_DESCRIPTION_FORUM_CHANNEL:
    'Allows members to read previous messages and posts created in this channel. If this permission is disabled, members only see messages and posts created when they are online.',
  ROLE_PERMISSIONS_SEND_TTS_MESSAGES_DESCRIPTION_CATEGORY:
    'Allows members to send text-to-speech messages in these channels by starting a message with /tts. These messages can be heard by anyone focused on that channel.',
  ROLE_PERMISSIONS_SEND_TTS_MESSAGES_DESCRIPTION_TEXT:
    'Allows members to send text-to-speech messages in this channel by starting a message with /tts. These messages can be heard by anyone focused on this channel.',
  ROLE_PERMISSIONS_USE_APPLICATION_COMMANDS_DESCRIPTION_CATEGORY:
    'Allows members to use commands from applications in these channels, including slash commands and context menu commands.',
  ROLE_PERMISSIONS_USE_APPLICATION_COMMANDS_DESCRIPTION_TEXT:
    'Allows members to use commands from applications in this channel, including slash commands and context menu commands.',
  ROLE_PERMISSIONS_SEND_VOICE_MESSAGES_DESCRIPTION_CATEGORY:
    'Allows members to send voice messages in these channels. Requires the "Attach Files" permission as well.',
  ROLE_PERMISSIONS_SEND_VOICE_MESSAGES_DESCRIPTION_TEXT:
    'Allows members to send voice messages in this channel. Requires the "Attach Files" permission as well.',
  ROLE_PERMISSIONS_SEND_POLLS_DESCRIPTION_CATEGORY: 'Allows members to create polls in these channels.',
  ROLE_PERMISSIONS_SEND_POLLS_DESCRIPTION_TEXT: 'Allows members to create polls in this channel.',
  ROLE_PERMISSIONS_CONNECT_DESCRIPTION_CATEGORY_EVERYONE:
    'Allows members to join these voice channels and hear others. Disabling this and the View Channel permissions for @everyone will make these channels private.',
  ROLE_PERMISSIONS_CONNECT_DESCRIPTION_STAGE_EVERYONE:
    'Allow members to join this Stage channel as the audience. Disabling this and the View Channel permissions for @everyone will make this channel private.',
  ROLE_PERMISSIONS_CONNECT_DESCRIPTION_VOICE_EVERYONE:
    'Allows members to join this voice channel and hear others. Disabling this and the View Channel permissions for @everyone will make this channel private.',
  ROLE_PERMISSIONS_CONNECT_DESCRIPTION_CATEGORY: 'Allows members to join these voice channels and hear others.',
  ROLE_PERMISSIONS_CONNECT_DESCRIPTION_STAGE: 'Allow members to join this Stage channel as the audience.',
  ROLE_PERMISSIONS_CONNECT_DESCRIPTION_VOICE: 'Allows members to join this voice channel and hear others.',
  ROLE_PERMISSIONS_SPEAK_DESCRIPTION_CATEGORY:
    'Allows members to talk in these voice channels. If this permission is disabled, members are default muted until somebody with the “Mute Members” permission un-mutes them.',
  ROLE_PERMISSIONS_SPEAK_DESCRIPTION_STAGE: 'Allow members to be Speakers in this channel.',
  ROLE_PERMISSIONS_SPEAK_DESCRIPTION_VOICE:
    'Allows members to talk in this voice channel. If this permission is disabled, members are default muted until somebody with the “Mute Members” permission un-mutes them.',
  ROLE_PERMISSIONS_STREAM_DESCRIPTION_CATEGORY:
    'Allows members to share their video, screen share, or stream a game in these voice channels.',
  ROLE_PERMISSIONS_STREAM_DESCRIPTION_STAGE:
    'Allows speakers to share their video, screen share, or stream a game in this Stage channel.',
  ROLE_PERMISSIONS_STREAM_DESCRIPTION_VOICE:
    'Allows members to share their video, screen share, or stream a game in this voice channel.',
  ROLE_PERMISSIONS_USE_EMBEDDED_ACTIVITIES_DESCRIPTION_CATEGORY: 'Allows members to use Activities in these channels.',
  ROLE_PERMISSIONS_USE_EMBEDDED_ACTIVITIES_DESCRIPTION_THREADS:
    "Allows members to use Activities in this channel's threads.",
  ROLE_PERMISSIONS_USE_EMBEDDED_ACTIVITIES_DESCRIPTION_CHANNEL: 'Allows members to use Activities in this channel.',
  ROLE_PERMISSIONS_USE_EXTERNAL_APPS_DESCRIPTION_CATEGORY:
    'Allows apps that members have added to their account to post messages in these channels. When disabled, the messages will be private.',
  ROLE_PERMISSIONS_USE_EXTERNAL_APPS_DESCRIPTION_THREADS:
    "Allows members to use External Apps in this channel's threads.",
  ROLE_PERMISSIONS_USE_EXTERNAL_APPS_DESCRIPTION_CHANNEL:
    'Allows apps that members have added to their account to post messages in this channel. When disabled, the messages will be private.',
  ROLE_PERMISSIONS_USE_VAD_DESCRIPTION_CATEGORY:
    'Allows members to speak in these voice channels by simply talking. If this permission is disabled, members are required to use Push-to-talk. Good for controlling background noise or noisy members.',
  ROLE_PERMISSIONS_USE_VAD_DESCRIPTION_STAGE:
    'Allow Speaker voices to be heard automatically when they start talking. If this permission is disabled, Speakers will be required to use Push to Talk.',
  ROLE_PERMISSIONS_USE_VAD_DESCRIPTION_VOICE:
    'Allows members to speak in this voice channel by simply talking. If this permission is disabled, members are required to use Push-to-talk. Good for controlling background noise or noisy members.',
  ROLE_PERMISSIONS_MUTE_MEMBERS_DESCRIPTION_CATEGORY:
    'Allows members to mute other members in these voice channels for everyone.',
  ROLE_PERMISSIONS_MUTE_MEMBERS_DESCRIPTION_STAGE:
    '(Required for Stage moderator) Allow members to add or remove Speakers.',
  ROLE_PERMISSIONS_MUTE_MEMBERS_DESCRIPTION_VOICE:
    'Allows members to mute other members in this voice channel for everyone.',
  ROLE_PERMISSIONS_DEAFEN_MEMBERS_DESCRIPTION_CATEGORY:
    'Allows members to deafen other members in these voice channels, which means they won’t be able to speak or hear others.',
  ROLE_PERMISSIONS_DEAFEN_MEMBERS_DESCRIPTION_VOICE:
    'Allows members to deafen other members in this voice channel, which means they won’t be able to speak or hear others.',
  ROLE_PERMISSIONS_MOVE_MEMBERS_DESCRIPTION_CATEGORY:
    'Allows members to disconnect other members from these channels. They will also be able to move somebody into other channels that they have this permission in.',
  ROLE_PERMISSIONS_MOVE_MEMBERS_DESCRIPTION_STAGE:
    '(Required for Stage moderator) Allow members to force others to disconnect from this channel.',
  ROLE_PERMISSIONS_MOVE_MEMBERS_DESCRIPTION_VOICE:
    'Allows members to disconnect other members from this channel. They will also be able to move somebody into other channels that they have this permission in.',
  ROLE_PERMISSIONS_REQUEST_TO_SPEAK_DESCRIPTION_CATEGORY:
    'Allow requests to speak in these Stage channels. Stage moderators manually approve or deny each request.',
  ROLE_PERMISSIONS_REQUEST_TO_SPEAK_DESCRIPTION_STAGE:
    'Allow requests to speak in this Stage channel. Stage moderators manually approve or deny each request.',
  ROLE_PERMISSIONS_MANAGE_THREADS_AND_FORUMS_DESCRIPTION_CATEGORY:
    'Allows members to rename, delete, close, and turn on slow mode for threads and posts in these channels. They can also view private threads.',
  ROLE_PERMISSIONS_MANAGE_THREADS_AND_FORUMS_DESCRIPTION_TEXT:
    'Allows members to rename, delete, close, and turn on slow mode for posts in this channel.',
  ROLE_PERMISSIONS_MANAGE_THREADS_DESCRIPTION_TEXT:
    'Allows members to rename, delete, close, and turn on slow mode for threads in this channel. They can also view private threads.',
  ROLE_PERMISSIONS_CREATE_PUBLIC_THREADS_DESCRIPTION_CATEGORY:
    'Allow members to create threads that everyone in these channels can view.',
  ROLE_PERMISSIONS_CREATE_PUBLIC_THREADS_DESCRIPTION_TEXT:
    'Allow members to create threads that everyone in this channel can view.',
  ROLE_PERMISSIONS_CREATE_PRIVATE_THREADS_DESCRIPTION_CATEGORY:
    'Allow members to create invite-only threads in these channels.',
  ROLE_PERMISSIONS_CREATE_PRIVATE_THREADS_DESCRIPTION_TEXT:
    'Allow members to create invite-only threads in this channel.',
  ROLE_PERMISSIONS_SEND_MESSAGES_IN_THREADS_AND_FORUM_POSTS_DESCRIPTION_CATEGORY:
    'Allow members to send messages in threads and posts under these channels.',
  ROLE_PERMISSIONS_SEND_MESSAGES_IN_THREADS_AND_FORUM_POSTS_DESCRIPTION_TEXT:
    'Allow members to send messages in threads and posts under this channel.',
  ROLE_PERMISSIONS_SEND_MESSAGES_IN_THREADS_DESCRIPTION_TEXT:
    'Allow members to send messages in threads under this channel.',
  ROLE_PERMISSIONS_MANAGE_EVENTS_DESCRIPTION_CATEGORY: 'Allows members to edit and cancel events in these channels.',
  ROLE_PERMISSIONS_MANAGE_EVENTS_DESCRIPTION_CHANNEL: 'Allows members to edit and cancel events in this channel.',
  ROLE_PERMISSIONS_CREATE_EVENTS_DESCRIPTION_CATEGORY: 'Allows members to create events in these channels.',
  ROLE_PERMISSIONS_CREATE_EVENTS_DESCRIPTION_CHANNEL: 'Allows members to create events in this channel.',
};
