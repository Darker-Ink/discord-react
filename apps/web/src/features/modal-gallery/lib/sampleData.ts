import { ChannelType, type APIRole } from 'discord-api-types/v10';
import type { APIMessage, APIResolvedUser } from 'discord-mana';

const createAvatar = (color: string) => {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">
      <rect width="40" height="40" fill="${color}" />
      <circle cx="20" cy="16" r="7" fill="#fff" />
      <path d="M6 40a14 14 0 0 1 28 0" fill="#fff" />
    </svg>
  `;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};

const createUser = (id: string, username: string, name: string, color: string) =>
  ({
    id,
    username,
    global_name: name,
    discriminator: '0',
    avatar: null,
    avatar_url: createAvatar(color),
  }) satisfies APIResolvedUser;

export const sampleUsers = {
  me: createUser('100', 'darkerink', 'DarkerInk', '#5b8def'),
  nelly: createUser('101', 'nelly', 'Nelly', '#e667af'),
  phibi: createUser('102', 'phibi.exe', 'Phibi', '#4dab6d'),
  cap: createUser('103', 'cap_', 'Cap', '#d98c3f'),
  graggle: createUser('104', 'graggle', 'Graggle', '#8b6fe8'),
  locke: createUser('105', 'locke', 'Locke', '#d9534f'),
};

export const sampleGuild = {
  id: '200',
  name: 'Wumpus Hideout',
  icon: null,
  owner_id: sampleUsers.me.id,
};

const createRole = (id: string, name: string, color: number, position: number) =>
  ({
    id,
    name,
    color,
    colors: { primary_color: color, secondary_color: null, tertiary_color: null },
    position,
    permissions: '0',
    hoist: false,
    managed: false,
    mentionable: false,
    flags: 0,
  }) satisfies APIRole;

/** From the highest to the lowest. */
export const sampleRoles = [
  createRole('301', 'Admin', 0xe74c3c, 5),
  createRole('302', 'Moderator', 0x3498db, 4),
  createRole('303', 'Artist', 0xe667af, 3),
  createRole('304', 'Regular', 0x2ecc71, 2),
  createRole('305', 'New here', 0, 1),
];

const createChannel = <Type extends ChannelType>(id: string, type: Type, name: string, parentId: string | null) => ({
  id,
  type,
  name,
  parent_id: parentId,
  guild_id: sampleGuild.id,
  position: Number(id) - 400,
});

export const sampleChannels = {
  category: createChannel('400', ChannelType.GuildCategory, 'Text Channels', null),
  general: createChannel('401', ChannelType.GuildText, 'general', '400'),
  artwork: createChannel('402', ChannelType.GuildText, 'artwork', '400'),
  announcements: createChannel('403', ChannelType.GuildAnnouncement, 'announcements', '400'),
  help: createChannel('404', ChannelType.GuildForum, 'help', '400'),
  voice: createChannel('405', ChannelType.GuildVoice, 'Lounge', '400'),
  stage: createChannel('406', ChannelType.GuildStageVoice, 'Town Hall', '400'),
};

export const sampleMessage = {
  id: '500',
  channel_id: sampleChannels.general.id,
  type: 0,
  timestamp: '2026-12-31T18:24:00.000Z',
  edited_timestamp: null,
  content: 'Did anyone save the **soup recipe** from yesterday?',
  author: sampleUsers.nelly,
} satisfies APIMessage;
