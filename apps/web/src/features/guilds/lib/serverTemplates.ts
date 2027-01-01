import { intl, t, type PlainMessage } from '@discord-react/intl';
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
  label: PlainMessage;

  /** An image's URL. */
  icon: string;

  /** Their names are in the language that's used when the server is made. */
  createChannels: () => NewGuildChannel[];

  roles?: TemplateRole[];
  systemChannelId: string | null;
}

type ChannelSketch = Pick<NewGuildChannel, 'name' | 'type'>;

interface Category {
  name: PlainMessage;
  channels: ChannelSketch[];
}

const text = (name: PlainMessage): ChannelSketch => ({ name: intl.string(name), type: ChannelType.GuildText });
const voice = (name: PlainMessage): ChannelSketch => ({ name: intl.string(name), type: ChannelType.GuildVoice });

const studyRoom = (number: number): ChannelSketch => ({
  name: intl.formatToPlainString(t.GUILD_TEMPLATE_NAME_VOICE_STUDY_ROOM, { number }),
  type: ChannelType.GuildVoice,
});

/** The first category's channels get the ids 01, 02 and so on, the second one's 11, 12… */
const createChannels = (categories: Category[]) =>
  categories.flatMap(({ name, channels }, category): NewGuildChannel[] => [
    { id: `${category}0`, parent_id: null, name: intl.string(name), type: ChannelType.GuildCategory },
    ...channels.map((channel, index) => ({
      id: `${category}${index + 1}`,
      parent_id: `${category}0`,
      ...channel,
    })),
  ]);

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

export const EMPTY_SERVER: ServerTemplate = {
  code: '2TffvPucqHkN',
  label: t.GUILD_TEMPLATE_HEADER_CREATE,
  icon: createIcon,
  createChannels: () => [],
  systemChannelId: null,
};

export const SERVER_TEMPLATES: ServerTemplate[] = [
  {
    code: 'hvtBQMfw6uSJ',
    label: t.GUILD_TEMPLATE_HEADER_GAMING,
    icon: gamingIcon,
    systemChannelId: '01',

    createChannels: () =>
      createChannels([
        {
          name: t.GUILD_TEMPLATE_NAME_CATEGORY_TEXT,
          channels: [text(t.GUILD_TEMPLATE_NAME_GENERAL), text(t.GUILD_TEMPLATE_NAME_CLIPS_AND_HIGHLIGHTS)],
        },
        {
          name: t.GUILD_TEMPLATE_NAME_CATEGORY_VOICE,
          channels: [voice(t.GUILD_TEMPLATE_NAME_VOICE_LOBBY), voice(t.GUILD_TEMPLATE_NAME_VOICE_GAMING)],
        },
      ]),
  },
  {
    code: 'hgM48av5Q69A',
    label: t.GUILD_TEMPLATE_HEADER_FRIEND,
    icon: friendsIcon,
    systemChannelId: '01',

    createChannels: () =>
      createChannels([
        {
          name: t.GUILD_TEMPLATE_NAME_CATEGORY_TEXT,
          channels: [
            text(t.GUILD_TEMPLATE_NAME_GENERAL),
            text(t.GUILD_TEMPLATE_NAME_GAME),
            text(t.GUILD_TEMPLATE_NAME_MUSIC),
          ],
        },
        {
          name: t.GUILD_TEMPLATE_NAME_CATEGORY_VOICE,
          channels: [voice(t.GUILD_TEMPLATE_NAME_VOICE_LOUNGE), voice(t.GUILD_TEMPLATE_NAME_VOICE_STREAM_ROOM)],
        },
      ]),
  },
  {
    code: 'FbwUwRp4j8Es',
    label: t.GUILD_TEMPLATE_HEADER_STUDY,
    icon: studyGroupIcon,
    systemChannelId: '11',

    createChannels: () =>
      createChannels([
        {
          name: t.GUILD_TEMPLATE_NAME_CATEGORY_INFORMATION,
          channels: [text(t.GUILD_TEMPLATE_NAME_WELCOME_AND_RULES), text(t.GUILD_TEMPLATE_NAME_NOTES_RESOURCES)],
        },
        {
          name: t.GUILD_TEMPLATE_NAME_CATEGORY_TEXT,
          channels: [
            text(t.GUILD_TEMPLATE_NAME_GENERAL),
            text(t.GUILD_TEMPLATE_NAME_HOMEWORK_HELP),
            text(t.GUILD_TEMPLATE_NAME_SESSION_PLANNING),
            text(t.GUILD_TEMPLATE_NAME_OFF_TOPIC),
          ],
        },
        {
          name: t.GUILD_TEMPLATE_NAME_CATEGORY_VOICE,
          channels: [voice(t.GUILD_TEMPLATE_NAME_VOICE_LOUNGE), studyRoom(1), studyRoom(2)],
        },
      ]),
  },
  {
    code: 'Ctg7PUHcQmZu',
    label: t.GUILD_TEMPLATE_HEADER_SCHOOL_CLUB,
    icon: schoolClubIcon,
    systemChannelId: '11',

    createChannels: () =>
      createChannels([
        {
          name: t.GUILD_TEMPLATE_NAME_CATEGORY_INFORMATION,
          channels: [
            text(t.GUILD_TEMPLATE_NAME_WELCOME_AND_RULES),
            text(t.GUILD_TEMPLATE_NAME_ANNOUNCEMENTS),
            text(t.GUILD_TEMPLATE_NAME_RESOURCES),
          ],
        },
        {
          name: t.GUILD_TEMPLATE_NAME_CATEGORY_TEXT,
          channels: [
            text(t.GUILD_TEMPLATE_NAME_GENERAL),
            text(t.GUILD_TEMPLATE_NAME_MEETING_PLANS),
            text(t.GUILD_TEMPLATE_NAME_OFF_TOPIC),
          ],
        },
        {
          name: t.GUILD_TEMPLATE_NAME_CATEGORY_VOICE,
          channels: [
            voice(t.GUILD_TEMPLATE_NAME_VOICE_LOUNGE),
            voice(t.GUILD_TEMPLATE_NAME_VOICE_MEETING_ROOM_1),
            voice(t.GUILD_TEMPLATE_NAME_VOICE_MEETING_ROOM_2),
          ],
        },
      ]),

    roles: SCHOOL_CLUB_ROLES,
  },
  {
    code: '64UDvRNCC52Y',
    label: t.GUILD_TEMPLATE_HEADER_COMMUNITY,
    icon: localCommunityIcon,
    systemChannelId: '11',

    createChannels: () =>
      createChannels([
        {
          name: t.GUILD_TEMPLATE_NAME_CATEGORY_INFORMATION,
          channels: [
            text(t.GUILD_TEMPLATE_NAME_WELCOME_AND_RULES),
            text(t.GUILD_TEMPLATE_NAME_ANNOUNCEMENTS),
            text(t.GUILD_TEMPLATE_NAME_RESOURCES),
          ],
        },
        {
          name: t.GUILD_TEMPLATE_NAME_CATEGORY_TEXT,
          channels: [
            text(t.GUILD_TEMPLATE_NAME_GENERAL),
            text(t.GUILD_TEMPLATE_NAME_MEETING_PLANS),
            text(t.GUILD_TEMPLATE_NAME_OFF_TOPIC),
          ],
        },
        {
          name: t.GUILD_TEMPLATE_NAME_CATEGORY_VOICE,
          channels: [voice(t.GUILD_TEMPLATE_NAME_VOICE_LOUNGE), voice(t.GUILD_TEMPLATE_NAME_VOICE_MEETING_ROOM)],
        },
      ]),
  },
  {
    code: '6exdzMgjZgah',
    label: t.GUILD_TEMPLATE_HEADER_CREATOR,
    icon: creatorsIcon,
    systemChannelId: '11',

    createChannels: () =>
      createChannels([
        {
          name: t.GUILD_TEMPLATE_NAME_CATEGORY_INFORMATION,
          channels: [text(t.GUILD_TEMPLATE_NAME_WELCOME_AND_RULES), text(t.GUILD_TEMPLATE_NAME_ANNOUNCEMENTS)],
        },
        {
          name: t.GUILD_TEMPLATE_NAME_CATEGORY_TEXT,
          channels: [
            text(t.GUILD_TEMPLATE_NAME_GENERAL),
            text(t.GUILD_TEMPLATE_NAME_EVENTS),
            text(t.GUILD_TEMPLATE_NAME_IDEAS_AND_FEEDBACK),
          ],
        },
        {
          name: t.GUILD_TEMPLATE_NAME_CATEGORY_VOICE,
          channels: [
            voice(t.GUILD_TEMPLATE_NAME_VOICE_LOUNGE),
            voice(t.GUILD_TEMPLATE_NAME_VOICE_COMMUNITY_HANGOUT),
            voice(t.GUILD_TEMPLATE_NAME_VOICE_STREAM_ROOM),
          ],
        },
      ]),
  },
];
