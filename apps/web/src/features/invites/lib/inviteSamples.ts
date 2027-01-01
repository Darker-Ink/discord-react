import type { Invite } from '@discord/core';
import { ChannelType, InviteFlags, InviteTargetType, InviteType } from 'discord-api-types/v10';
import { sampleRoles, sampleUsers } from '@/features/modal-gallery';

const guild = {
  id: '800',
  name: 'Soup Society',
  icon: null,
  splash: null,
  banner: null,
  description: null,
  features: [],
  verification_level: 0,
  vanity_url_code: null,
  nsfw_level: 0,
  premium_subscription_count: 0,
};

/** The user isn't in any of these. */
export const server = {
  type: InviteType.Guild,
  code: 'soup',
  channel: { id: '801', type: ChannelType.GuildText, name: 'general' },
  guild,
  inviter: sampleUsers.nelly,
  approximate_member_count: 1234,
  approximate_presence_count: 321,
  expires_at: null,
} as Invite;

export const withNickname: Invite = { ...server, code: 'nickname', is_nickname_changeable: true };
export const withRoles = { ...server, code: 'roles', roles: sampleRoles } as unknown as Invite;

export const longName = {
  ...server,
  code: 'long',
  approximate_presence_count: 0,
  approximate_member_count: 1,
  guild: {
    ...guild,
    features: ['VERIFIED', 'COMMUNITY'],
    name: 'The very long and quite official society for soup, stew and everything else that needs a spoon to eat it',
  },
} as Invite;

export const withSplash = { ...server, code: 'splash', guild: { ...guild, splash: 'broth' } } as Invite;
export const guest: Invite = { ...server, code: 'guest', flags: InviteFlags.IsGuestInvite };

export const stream = {
  ...server,
  code: 'stream',
  target_type: InviteTargetType.Stream,
  target_user: sampleUsers.phibi,
} as Invite;

export const activity = {
  ...server,
  code: 'activity',
  target_type: InviteTargetType.EmbeddedApplication,
  target_application: { id: '900', name: 'Spoon Toss', icon: null, description: '' },
} as unknown as Invite;

export const group = {
  type: InviteType.GroupDM,
  code: 'soupclub',
  channel: { id: '810', type: ChannelType.GroupDM, name: 'Soup club', icon: null },
  inviter: sampleUsers.nelly,
  approximate_member_count: 4,
  expires_at: null,
} as unknown as Invite;

export const unnamedGroup = {
  ...group,
  code: 'unnamed',
  channel: {
    id: '811',
    type: ChannelType.GroupDM,
    name: null,
    icon: null,
    recipients: [{ username: 'nelly' }, { username: 'cap_' }],
  },
} as unknown as Invite;
