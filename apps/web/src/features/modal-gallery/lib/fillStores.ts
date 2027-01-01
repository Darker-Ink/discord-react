import {
  ChannelType,
  type Channel,
  type Guild,
  type Member,
  type Presence,
  type Status,
  type User,
} from '@discord/core';
import { client } from '@/shared/lib/client';
import { sampleChannels, sampleGuild, sampleRoles, sampleUsers } from './sampleData';

const JOINED_AT = '2024-01-05T12:00:00.000Z';
const ADMIN_PERMISSIONS = String((1n << 53n) - 1n);
const STATUSES: Status[] = ['online', 'online', 'idle', 'dnd', 'offline', 'offline'];

const people = Object.values(sampleUsers) as unknown as User[];
const [admin, ...otherRoles] = sampleRoles;

const everyone = {
  ...admin,
  id: sampleGuild.id,
  name: '@everyone',
  color: 0,
  colors: { primary_color: 0, secondary_color: null, tertiary_color: null },
  position: 0,
  permissions: '1071698660929',
};

const guild = {
  ...sampleGuild,
  features: ['COMMUNITY', 'NEWS'],
  joined_at: JOINED_AT,
  member_count: people.length,
  emojis: [],
  stickers: [],

  roles: Object.fromEntries(
    [everyone, { ...admin, permissions: ADMIN_PERMISSIONS }, ...otherRoles].map((role) => [role.id, role]),
  ),
} as unknown as Guild;

/** The first friend is an admin too, and everyone after that has the next role. */
const members = people.map((user, index) => ({
  user_id: user.id,
  roles: [sampleRoles[Math.max(index - 1, 0)].id],
  joined_at: JOINED_AT,
})) as Member[];

const presences: Presence[] = people.map(({ id }, index) => ({
  user: { id },
  guild_id: guild.id,
  status: STATUSES[index],
}));

const directMessage = { id: '700', type: ChannelType.DM, recipient_ids: [sampleUsers.nelly.id] } as Channel;

/** Gives the client the same people and server as the samples, so modals can look them up. */
export const fillStores = () => {
  client.dispatch('USER_UPDATE', people[0]);

  client.dispatch('GUILD_CREATE', {
    guild,
    channels: Object.values(sampleChannels) as Channel[],
    members,
    presences,
    users: people,
    voiceStates: [],
    scheduledEvents: [],
    stageInstances: [],
    activityInstances: [],
    hasAllThreads: true,
  });

  client.dispatch('CHANNEL_CREATE', directMessage);
};
