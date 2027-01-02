import { NewMemberActionType, type Channel, type Message } from '@discord/core';
import { ChannelType, GuildFeature, OverwriteType, PermissionFlagsBits } from 'discord-api-types/v10';
import {
  sampleChannels,
  sampleGuild,
  sampleMessage,
  sampleRoles,
  sampleUsers,
  type ModalSamples,
} from '@/features/modal-gallery';
import { channelModals } from './modals';

const { announcements, artwork, category, general, help, voice } = sampleChannels;
const channels = Object.values(sampleChannels);
const save = (value?: unknown) => console.info('Saved', value);

const guild = { ...sampleGuild, features: [GuildFeature.Community, GuildFeature.News] };
const people = Object.values(sampleUsers);

const [admin, ...otherRoles] = sampleRoles;
const roles = [{ ...admin, permissions: String(PermissionFlagsBits.Administrator) }, ...otherRoles];

const createOptions = {
  guild,
  category,
  member: { id: sampleUsers.me.id, roles: [], permissions: '0' },
  roles,
  members: people,
  makesProfilePublic: true,
};

const staffChannel = {
  ...artwork,
  id: '410',
  name: 'staff',
  permission_overwrites: [
    { id: guild.id, type: OverwriteType.Role, allow: '0', deny: String(PermissionFlagsBits.ViewChannel) },
  ],
};

const everyoneRole = {
  ...sampleRoles[0],
  id: guild.id,
  name: '@everyone',
  color: 0,
  permissions: String(PermissionFlagsBits.ViewChannel | PermissionFlagsBits.SendMessages),
};

const tag = { id: '600', name: 'Recipes', moderated: false, emoji_id: null, emoji_name: '🍜' };

const task = {
  channel_id: general.id,
  action_type: NewMemberActionType.Chat,
  title: 'Say hi to everyone',
  description: '',
  emoji: { id: null, name: '👋' },
  icon: null,
};

const topic = 'Anything goes, but **be kind**. Soup recipes: https://example.com/soup';

const threads = [
  {
    thread: { ...general, id: '1588255417958400000', type: ChannelType.PublicThread, name: 'Soup recipes' },
    parent: general,
    lastMessage: { ...sampleMessage, id: '1588255417958400000' },
    members: [sampleUsers.nelly, sampleUsers.phibi, sampleUsers.cap],
  },
  {
    thread: { ...artwork, id: '1583997360537600000', type: ChannelType.PublicThread, name: 'December sketches' },
    parent: artwork,
    members: people,
  },
];

const followDestinations = [{ guild, channels: [general, artwork, announcements] }];

const newMemberTask = {
  guildId: guild.id,
  everyonePermissions: everyoneRole.permissions,
  channels,
  onSave: save,
};

const createPicture = async () => {
  const canvas = Object.assign(document.createElement('canvas'), { width: 128, height: 128 });
  const context = canvas.getContext('2d')!;

  context.fillStyle = '#5b8def';
  context.fillRect(0, 0, 128, 128);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve));

  return new File([blob!], 'soup.png', { type: 'image/png' });
};

export const samples: ModalSamples = {
  title: 'Channels',
  modals: {
    'Create channel': () => channelModals.createChannel.open(createOptions),

    'Create forum': () => {
      return channelModals.createChannel.open({ ...createOptions, initialType: ChannelType.GuildForum });
    },

    'Forum examples': () => channelModals.forumExamples.open(),

    'Create stage': () => {
      return channelModals.createChannel.open({ ...createOptions, initialType: ChannelType.GuildStageVoice });
    },

    'Create announcement channel': () => {
      return channelModals.createChannel.open({
        ...createOptions,
        initialType: ChannelType.GuildAnnouncement,
      });
    },

    'Create channel without permission': () => {
      return channelModals.createChannel.open({ ...createOptions, member: { id: '1', roles: [], permissions: '0' } });
    },

    'Create category': () => {
      return channelModals.createChannel.open({
        ...createOptions,
        category: null,
        initialType: ChannelType.GuildCategory,
      });
    },

    'Duplicate channel': () => channelModals.createChannel.open({ ...createOptions, duplicateOf: general }),

    'Create channel from settings': () => {
      return channelModals.createPrivateChannel.open({
        guild,
        member: createOptions.member,
        categories: [category],
        onCreated: save,
      });
    },

    'Delete channel': () => channelModals.deleteChannel.open({ channel: general }),
    'Delete voice channel with events': () => channelModals.deleteChannel.open({ channel: voice, eventCount: 2 }),

    'Delete channel with subscribers': () =>
      channelModals.deleteChannel.open({ channel: artwork, subscriberCount: 12 }),

    'Delete category': () => channelModals.deleteChannel.open({ channel: category }),
    'Delete thread': () => channelModals.deleteChannel.open({ channel: threads[0].thread }),

    'Delete post': () => {
      return channelModals.deletePost.open({ post: threads[0].thread, canDeletePost: true, hasReplies: true });
    },

    'Delete message of post': () => {
      return channelModals.deletePost.open({ post: threads[0].thread, canDeletePost: false, hasReplies: true });
    },

    'Cannot delete channel': () => channelModals.cannotDeleteChannel.open({ blocker: 'updates', onOpenSettings: save }),

    'Channel topic': () => channelModals.topic.open({ channel: { ...general, topic } }),

    'Channel topic of a linked channel': () => {
      return channelModals.topic.open({
        channel: { ...general, topic, linked_lobby: { application_id: '1390000000000000000', lobby_id: '1' } },
        linkedApplication: { name: 'Soup Simulator' },
      });
    },

    'Voice channel status': () => channelModals.voiceStatus.open({ channel: voice, status: 'Making soup' }),

    'Follow channel': () => {
      return channelModals.followChannel.open({
        channel: announcements,
        guild,
        destinations: followDestinations,
        onFollowed: () => void channelModals.followed.open(),
      });
    },

    'Follow channel again': () => {
      return channelModals.followChannel.open({
        channel: announcements,
        guild,
        destinations: followDestinations,
        lastDestination: { guildId: guild.id, channelId: artwork.id },
      });
    },

    'Follow channel without servers': () => {
      return channelModals.followChannel.open({ channel: { ...announcements, nsfw: true }, guild, destinations: [] });
    },

    Followed: () => channelModals.followed.open(),
    'Sync permissions': () => channelModals.syncPermissions.open({ channel: general, category }),
    'Create forum tag': () => channelModals.forumTag.open({ channel: help }),
    'Edit forum tag': () => channelModals.forumTag.open({ channel: help, tag }),
    'Default reaction': () => channelModals.defaultReaction.open({ channel: help }),

    'Change default reaction': () => {
      return channelModals.defaultReaction.open({
        channel: { ...help, default_reaction_emoji: { emoji_id: null, emoji_name: '❤️' } },
      });
    },

    'Post guidelines': () => {
      return channelModals.postGuidelines.open({
        guidelines: '# Before you post\n- Search for your question first\n- Say what you already tried\n\nThanks!',
      });
    },

    'Who can post': () => {
      return channelModals.postPermissions.open({
        guildId: guild.id,
        channel: help,
        roles: [...roles, everyoneRole],
      });
    },

    'Add media to post': async () => {
      return channelModals.addPostMedia.open({
        post: { ...threads[0].thread, parent_id: help.id, message_count: 3 } as unknown as Channel,
        forum: help as unknown as Channel,
        firstMessage: sampleMessage as unknown as Message,
        file: { file: await createPicture() },
        onAdd: save,
        onSkip: save,
      });
    },

    'Create favorites category': () => channelModals.createFavoriteCategory.open({ onCreate: save }),
    'Change favorite nickname': () => channelModals.favoriteName.open({ channel: general, onSave: save }),

    'Rename favorites category': () => {
      return channelModals.favoriteName.open({ channel: category, nickname: 'Soup', onSave: save });
    },

    'Remove favorite': () => channelModals.removeFavorite.open({ channel: general, onRemove: save }),
    'Remove favorites category': () => channelModals.removeFavorite.open({ channel: category, onRemove: save }),

    'Favorites thread settings': () => {
      return channelModals.favoriteThreads.open({
        settings: { autoAdd: 'never', removeAfterDays: null, removeFrom: 'auto-added' },
        onSave: save,
      });
    },

    'Reorder while filtered': () => channelModals.showAllChannels.open({ onShowAll: save, onDontShowAgain: save }),
    'Reorder pinned channel': () => channelModals.unpinToReorder.open({ onUnpin: save }),
    'Voice channel full': () => channelModals.voiceChannelFull.open(),
    'Mute app': () => channelModals.muteChannel.open({ channelId: general.id, isMuted: false }),
    'Unmute app': () => channelModals.muteChannel.open({ channelId: general.id, isMuted: true }),
    'New member task': () => channelModals.newMemberTask.open(newMemberTask),
    'Edit new member task': () => channelModals.newMemberTask.open({ ...newMemberTask, task, onDelete: save }),

    'Default channel permissions': () => {
      return channelModals.defaultChannels.open({
        channels: [staffChannel, general, { ...staffChannel, id: '411', name: 'plans' }],
        channelId: '410',
      });
    },

    'Remove recommended channel': () => {
      return channelModals.removeRecommendedChannel.open({ channel: general, onRemove: save });
    },

    'Unlink channel': () => {
      const link = { channel: general, application: { name: 'Soup Simulator' } };

      return channelModals.unlinkChannel.open({
        ...link,
        chatName: 'Kitchen',
        linkedAt: new Date('2026-12-01'),
        linkedBy: 'nelly',
        onContinue: () => void channelModals.removeChannelLink.open(link),
      });
    },

    'Remove channel link': () => {
      return channelModals.removeChannelLink.open({ channel: general, application: { name: 'Soup Simulator' } });
    },
  },
};
