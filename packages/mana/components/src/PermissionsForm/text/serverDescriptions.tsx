import type { ReactNode } from 'react';
import { Anchor } from '../../Anchor';

/** What the permissions of a role do. */
export const SERVER_PERMISSION_DESCRIPTIONS = {
  ROLE_PERMISSIONS_USE_SOUNDBOARD_DESCRIPTION_LEARN_MORE: (helpCenterArticle: string): ReactNode => (
    <>
      {'Allows members to send sounds from server soundboard. '}
      <Anchor href={helpCenterArticle}>{'Learn more.'}</Anchor>
    </>
  ),
  ROLE_PERMISSIONS_PRIORITY_SPEAKER_DESCRIPTION_APP: (onClick?: () => void): ReactNode => (
    <>
      {
        'Allows members to be more easily heard in voice channels. When activated, the volume of others without this permission will be automatically lowered. Priority Speaker is activated by using the '
      }
      <strong>
        <Anchor onClick={onClick}>{'Push to Talk (Priority)'}</Anchor>
      </strong>
      {' keybind.'}
    </>
  ),
  ROLE_PERMISSIONS_ADMINISTRATOR_DESCRIPTION: (
    <>
      {
        'Members with this permission will have every permission and will also bypass all channel specific permissions or restrictions (for example, these members would get access to all private channels). '
      }
      <strong>{'This is a dangerous permission to grant'}</strong>
      {'.'}
    </>
  ) as ReactNode,
  ROLE_PERMISSIONS_VIEW_CHANNEL_DESCRIPTION: 'Allows members to view channels by default (excluding private channels).',
  ROLE_PERMISSIONS_MANAGE_CHANNELS_DESCRIPTION: 'Allows members to create, edit, or delete channels.',
  ROLE_PERMISSIONS_MANAGE_ROLES_DESCRIPTION:
    'Allows members to create new roles and edit or delete roles lower than their highest role. Also allows members to change permissions of individual channels that they have access to.',
  ROLE_PERMISSIONS_MANAGE_EXPRESSIONS_DESCRIPTION:
    'Allows members to edit or remove custom emoji, stickers, and sounds in this server.',
  ROLE_PERMISSIONS_CREATE_EXPRESSIONS_DESCRIPTION:
    'Allows members to add custom emoji, stickers, and sounds in this server.',
  ROLE_PERMISSIONS_VIEW_AUDIT_LOG_DESCRIPTION:
    'Allows members to view a record of who made which changes in this server.',
  ROLE_PERMISSIONS_VIEW_GUILD_ANALYTICS_DESCRIPTION:
    'Allows members to view Server Insights, which shows data on community growth, engagement, and more. This will allow them to see certain data about channel activity, even for channels they cannot access.',
  ROLE_PERMISSIONS_VIEW_CREATOR_MONETIZATION_ANALYTICS_DESCRIPTION:
    'Allows members to view Server Subscription Insights, which shows data on revenue, subscribers, and free trials.',
  ROLE_PERMISSIONS_MANAGE_WEBHOOKS_DESCRIPTION:
    'Allows members to create, edit, or delete webhooks, which can post messages from other apps or sites into this server.',
  ROLE_PERMISSIONS_MANAGE_SERVER_DESCRIPTION:
    "Allow members to change this server's name, switch regions, view all invites, add apps to this server and create and update AutoMod rules.",
  ROLE_PERMISSIONS_CREATE_INSTANT_INVITE_DESCRIPTION: 'Allows members to invite new people to this server.',
  ROLE_PERMISSIONS_CHANGE_NICKNAME_DESCRIPTION:
    'Allows members to change their own nickname, a custom name for just this server.',
  ROLE_PERMISSIONS_MANAGE_NICKNAMES_DESCRIPTION: 'Allows members to change the nicknames of other members.',
  ROLE_PERMISSIONS_KICK_MEMBERS_AND_REVIEW_APPLICATION_DESCRIPTION:
    'Kick will remove other members from this server. Kicked members will be able to rejoin if they have another invite. If the server enables Member Requirements, this permission enables the ability to approve or reject members who request to join.',
  ROLE_PERMISSIONS_BAN_MEMBERS_DESCRIPTION:
    'Allows members to permanently ban and delete the message history of other members from this server.',
  ROLE_PERMISSIONS_MODERATE_MEMBER_DESCRIPTION:
    'When you put a user in timeout they will not be able to send messages in chat, reply within threads, react to messages, or speak in voice or Stage channels.',
  ROLE_PERMISSIONS_SEND_MESSAGES_WITH_FORUMS_DESCRIPTION:
    'Allow members to send messages in text channels and create posts in forum channels.',
  ROLE_PERMISSIONS_EMBED_LINKS_DESCRIPTION:
    'Allows links that members share to show embedded content in text channels.',
  ROLE_PERMISSIONS_ATTACH_FILES_DESCRIPTION: 'Allows members to upload files or media in text channels.',
  ROLE_PERMISSIONS_ADD_REACTIONS_DESCRIPTION:
    'Allows members to add new emoji reactions to a message. If this permission is disabled, members can still react using any existing reactions on a message.',
  ROLE_PERMISSIONS_USE_EXTERNAL_EMOJIS_DESCRIPTION:
    'Allows members to use emoji from other servers, if they’re a Discord Nitro member.',
  ROLE_PERMISSIONS_USE_EXTERNAL_STICKERS_DESCRIPTION:
    'Allows members to use stickers from other servers, if they’re a Discord Nitro member.',
  ROLE_PERMISSIONS_MENTION_EVERYONE_DESCRIPTION:
    'Allows members to use @everyone (everyone in the server) or @here (only online members in that channel). They can also @mention all roles, even if the role’s “Allow anyone to mention this role” permission is disabled.',
  ROLE_PERMISSIONS_MANAGE_MESSAGES_DESCRIPTION:
    'Allows members to delete or remove embeds from messages by other members.',
  ROLE_PERMISSIONS_PIN_MESSAGES_DESCRIPTION: 'Allows members to pin or unpin any message.',
  ROLE_PERMISSIONS_BYPASS_SLOWMODE_DESCRIPTION: 'Allows members to send messages without being affected by slowmode.',
  ROLE_PERMISSIONS_MANAGE_OFFICIAL_MESSAGES_DESCRIPTION: 'Allows members to mark or unmark messages as official.',
  ROLE_PERMISSIONS_READ_MESSAGE_HISTORY_DESCRIPTION:
    'Allows members to read previous messages sent in channels. If this permission is disabled, members only see messages sent when they are online. This does not fully apply to threads and forum posts.',
  ROLE_PERMISSIONS_SEND_TTS_MESSAGES_DESCRIPTION:
    'Allows members to send text-to-speech messages by starting a message with /tts. These messages can be heard by anyone focused on the channel.',
  ROLE_PERMISSIONS_USE_APPLICATION_COMMANDS_GUILD_DESCRIPTION:
    'Allows members to use commands from applications, including slash commands and context menu commands.',
  ROLE_PERMISSIONS_USE_EXTERNAL_APPS_GUILD_DESCRIPTION:
    'Allows apps that members have added to their account to post messages. When disabled, the messages will be private.',
  ROLE_PERMISSIONS_SEND_VOICE_MESSAGE_GUILD_DESCRIPTION: 'Allows members to send voice messages.',
  ROLE_PERMISSIONS_SEND_POLLS_DESCRIPTION_GUILD: 'Allows members to create polls.',
  ROLE_PERMISSIONS_CONNECT_DESCRIPTION: 'Allows members to join voice channels and hear others.',
  ROLE_PERMISSIONS_SPEAK_DESCRIPTION:
    'Allows members to talk in voice channels. If this permission is disabled, members are default muted until somebody with the “Mute Members” permission un-mutes them.',
  ROLE_PERMISSIONS_STREAM_DESCRIPTION:
    'Allows members to share their video, screen share, or stream a game in this server.',
  ROLE_PERMISSIONS_USE_EMBEDDED_ACTIVITIES_DESCRIPTION: 'Allows members to use Activities.',
  ROLE_PERMISSIONS_USE_EXTERNAL_SOUNDS_DESCRIPTION:
    "Allows members to use sounds from other servers, if they're a Discord Nitro member.",
  ROLE_PERMISSIONS_USE_VAD_DESCRIPTION:
    'Allows members to speak in voice channels by simply talking. If this permission is disabled, members are required to use Push-to-talk. Good for controlling background noise or noisy members.',
  ROLE_PERMISSIONS_MUTE_MEMBERS_DESCRIPTION: 'Allows members to mute other members in voice channels for everyone.',
  ROLE_PERMISSIONS_DEAFEN_MEMBERS_DESCRIPTION:
    'Allows members to deafen other members in voice channels, which means they won’t be able to speak or hear others.',
  ROLE_PERMISSIONS_MOVE_MEMBERS_DESCRIPTION:
    'Allows members to disconnect or move other members between voice channels that the member with this permission has access to.',
  ROLE_PERMISSIONS_REQUEST_TO_SPEAK_DESCRIPTION:
    'Allow requests to speak in Stage channels. Stage moderators manually approve or deny each request.',
  ROLE_PERMISSIONS_MANAGE_EVENTS_DESCRIPTION: 'Allows members to edit and cancel events.',
  ROLE_PERMISSIONS_CREATE_EVENTS_DESCRIPTION: 'Allows members to create events.',
  ROLE_PERMISSIONS_MANAGE_THREADS_AND_FORUMS_DESCRIPTION:
    'Allows members to rename, delete, close, and turn on slow mode for threads and posts. They can also view private threads.',
  ROLE_PERMISSIONS_CREATE_PUBLIC_THREADS_DESCRIPTION:
    'Allow members to create threads that everyone in a channel can view.',
  ROLE_PERMISSIONS_CREATE_PRIVATE_THREADS_DESCRIPTION: 'Allow members to create invite-only threads.',
  ROLE_PERMISSIONS_SEND_MESSAGES_IN_THREADS_AND_FORUM_POSTS_DESCRIPTION:
    'Allow members to send messages in threads and in posts on forum channels.',
  VOICE_CHANNEL_STATUS_PERMISSION_DESCRIPTION: 'Allows members to create and edit voice channel status.',
};
