import { ChannelType, type APIRole } from 'discord-api-types/v10';
import type { APIMessage, APIResolvedUser } from 'discord-mana';

/** The default avatar follows from the id. */
const createUser = (id: string, username: string, name: string) =>
  ({
    id,
    username,
    global_name: name,
    discriminator: '0',
    avatar: null,
  }) satisfies APIResolvedUser;

export const sampleUsers = {
  me: createUser('1174109841015177216', 'darkerink', 'DarkerInk'),
  nelly: createUser('1210348628074299392', 'nelly', 'Nelly'),
  phibi: createUser('1246587415150198784', 'phibi.exe', 'Phibi'),
  cap: createUser('1282826202242875392', 'cap_', 'Cap'),
  graggle: createUser('1319064989322969088', 'graggle', 'Graggle'),
  locke: createUser('1355303776398868480', 'locke', 'Locke'),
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
  mentions: [],
  embeds: [],
  attachments: [],
} satisfies APIMessage;
