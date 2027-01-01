import { ChannelType, PermissionFlagsBits, type APIRole } from 'discord-api-types/v10';
import type { NewGuildChannel } from '@discord-react/core';
import createIcon from '@/features/guilds/assets/templates/create.svg';
import creatorsIcon from '@/features/guilds/assets/templates/creators.svg';
import friendsIcon from '@/features/guilds/assets/templates/friends.svg';
import gamingIcon from '@/features/guilds/assets/templates/gaming.svg';
import localCommunityIcon from '@/features/guilds/assets/templates/local-community.svg';
import schoolClubIcon from '@/features/guilds/assets/templates/school-club.svg';
import studyGroupIcon from '@/features/guilds/assets/templates/study-group.svg';

type TemplateRole = Pick<APIRole, 'id' | 'name' | 'permissions'> & Partial<APIRole>;

export interface ServerTemplate {
  code: string;
  label: string;

  /** An image's URL. */
  icon: string;

  channels: NewGuildChannel[];
  roles?: TemplateRole[];
  systemChannelId: string | null;
}

type ChannelSketch = Pick<NewGuildChannel, 'name' | 'type'>;

const text = (name: string): ChannelSketch => ({ name, type: ChannelType.GuildText });
const voice = (name: string): ChannelSketch => ({ name, type: ChannelType.GuildVoice });

const createChannels = (categories: Record<string, ChannelSketch[]>) =>
  Object.entries(categories).flatMap(([name, channels], category): NewGuildChannel[] => [
    { id: `${category}0`, parent_id: null, name, type: ChannelType.GuildCategory },
    ...channels.map((channel, index) => ({
      id: `${category}${index + 1}`,
      parent_id: `${category}0`,
      ...channel,
    })),
  ]);

const createTemplate = ({
  categories,
  systemChannel = 'general',
  ...template
}: Omit<ServerTemplate, 'channels' | 'systemChannelId'> & {
  categories: Record<string, ChannelSketch[]>;
  systemChannel?: string;
}): ServerTemplate => {
  const channels = createChannels(categories);

  return { ...template, channels, systemChannelId: channels.find(({ name }) => name === systemChannel)?.id ?? null };
};

const combinePermissions = (...permissions: bigint[]) =>
  permissions.reduce((combined, permission) => combined | permission, 0n);

const EVERYONE_PERMISSIONS = combinePermissions(
  PermissionFlagsBits.CreateInstantInvite,
  PermissionFlagsBits.ChangeNickname,
  PermissionFlagsBits.ViewChannel,
  PermissionFlagsBits.SendMessages,
  PermissionFlagsBits.EmbedLinks,
  PermissionFlagsBits.AttachFiles,
  PermissionFlagsBits.ReadMessageHistory,
  PermissionFlagsBits.MentionEveryone,
  PermissionFlagsBits.UseExternalEmojis,
  PermissionFlagsBits.UseExternalStickers,
  PermissionFlagsBits.AddReactions,
  PermissionFlagsBits.CreatePublicThreads,
  PermissionFlagsBits.CreatePrivateThreads,
  PermissionFlagsBits.SendMessagesInThreads,
  PermissionFlagsBits.SendPolls,
  PermissionFlagsBits.Connect,
  PermissionFlagsBits.Speak,
  PermissionFlagsBits.UseVAD,
  PermissionFlagsBits.Stream,
  PermissionFlagsBits.UseEmbeddedActivities,
  PermissionFlagsBits.UseSoundboard,
  PermissionFlagsBits.RequestToSpeak,
  PermissionFlagsBits.UseApplicationCommands,
  PermissionFlagsBits.CreateGuildExpressions,
  PermissionFlagsBits.CreateEvents,
  PermissionFlagsBits.UseExternalApps,
);

const OFFICER_PERMISSIONS = combinePermissions(
  EVERYONE_PERMISSIONS,
  PermissionFlagsBits.ManageRoles,
  PermissionFlagsBits.ManageChannels,
  PermissionFlagsBits.KickMembers,
  PermissionFlagsBits.BanMembers,
  PermissionFlagsBits.ManageNicknames,
  PermissionFlagsBits.ManageGuildExpressions,
  PermissionFlagsBits.ManageMessages,
  PermissionFlagsBits.SendTTSMessages,
);

const SCHOOL_CLUB_ROLES: TemplateRole[] = [
  { id: '00', name: '@everyone', permissions: EVERYONE_PERMISSIONS.toString() },
  {
    id: '01',
    name: 'officers (example)',
    permissions: OFFICER_PERMISSIONS.toString(),
    color: 0x2ecc71,
    hoist: true,
    mentionable: true,
  },
];

export const EMPTY_SERVER = createTemplate({
  code: '2TffvPucqHkN',
  label: 'Create My Own',
  icon: createIcon,
  categories: {},
});

export const SERVER_TEMPLATES = [
  createTemplate({
    code: 'hvtBQMfw6uSJ',
    label: 'Gaming',
    icon: gamingIcon,
    categories: {
      'Text Channels': [text('general'), text('clips-and-highlights')],
      'Voice Channels': [voice('Lobby'), voice('Gaming')],
    },
  }),
  createTemplate({
    code: 'hgM48av5Q69A',
    label: 'Friends',
    icon: friendsIcon,
    categories: {
      'Text Channels': [text('general'), text('games'), text('music')],
      'Voice Channels': [voice('Lounge'), voice('Stream Room')],
    },
  }),
  createTemplate({
    code: 'FbwUwRp4j8Es',
    label: 'Study Group',
    icon: studyGroupIcon,
    categories: {
      Information: [text('welcome-and-rules'), text('notes-resources')],
      'Text Channels': [text('general'), text('homework-help'), text('session-planning'), text('off-topic')],
      'Voice Channels': [voice('Lounge'), voice('Study Room 1'), voice('Study Room 2')],
    },
  }),
  createTemplate({
    code: 'Ctg7PUHcQmZu',
    label: 'School Club',
    icon: schoolClubIcon,
    categories: {
      Information: [text('welcome-and-rules'), text('announcements'), text('resources')],
      'Text Channels': [text('general'), text('meeting-plans'), text('off-topic')],
      'Voice Channels': [voice('Lounge'), voice('Meeting Room 1'), voice('Meeting Room 2')],
    },
    roles: SCHOOL_CLUB_ROLES,
  }),
  createTemplate({
    code: '64UDvRNCC52Y',
    label: 'Local Community',
    icon: localCommunityIcon,
    categories: {
      Information: [text('welcome-and-rules'), text('announcements'), text('resources')],
      'Text Channels': [text('general'), text('meeting-plans'), text('off-topic')],
      'Voice Channels': [voice('Lounge'), voice('Meeting Room')],
    },
  }),
  createTemplate({
    code: '6exdzMgjZgah',
    label: 'Artists & Creators',
    icon: creatorsIcon,
    categories: {
      Information: [text('welcome-and-rules'), text('announcements')],
      'Text Channels': [text('general'), text('events'), text('ideas-and-feedback')],
      'Voice Channels': [voice('Lounge'), voice('Community Hangout'), voice('Stream Room')],
    },
  }),
];
