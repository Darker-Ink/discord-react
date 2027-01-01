import { defineAlert, defineConfirm, defineModal } from '@/features/modals';
import { client } from '@/shared/lib/client';
import { deleteConfirms } from './lib/deleteConfirms';
import { listConfirms } from './lib/listConfirms';
import { permissionConfirms } from './lib/permissionConfirms';

export const channelModals = {
  ...deleteConfirms,
  ...listConfirms,
  ...permissionConfirms,

  createChannel: defineModal(() =>
    import('./components/CreateChannelModal').then((module) => module.CreateChannelModal),
  ),

  /** Open it with `openCreateChannel` or `openDuplicateChannel`. */
  newChannel: defineModal(() => import('./components/NewChannelModal').then((module) => module.NewChannelModal)),

  createPrivateChannel: defineModal(() =>
    import('./components/CreatePrivateChannelModal').then((module) => module.CreatePrivateChannelModal),
  ),

  topic: defineModal(() => import('./components/ChannelTopicModal').then((module) => module.ChannelTopicModal)),

  voiceStatus: defineModal(() => import('./components/VoiceStatusModal').then((module) => module.VoiceStatusModal)),

  activeThreads: defineModal(() =>
    import('./components/ActiveThreadsModal').then((module) => module.ActiveThreadsModal),
  ),

  followChannel: defineModal(() =>
    import('./components/FollowChannelModal').then((module) => module.FollowChannelModal),
  ),

  followed: defineAlert(() => ({
    title: "What a nice addition to your server. Lookin' real spiffy in here.",
    subtitle: 'The most important updates from this channel will now show up directly in your server. Enjoy!',
    buttonText: 'Got it!',
  })),

  forumTag: defineModal(() => import('./components/ForumTagModal').then((module) => module.ForumTagModal)),

  defaultReaction: defineModal(() =>
    import('./components/DefaultReactionModal').then((module) => module.DefaultReactionModal),
  ),

  postGuidelines: defineModal(() =>
    import('./components/PostGuidelinesModal').then((module) => module.PostGuidelinesModal),
  ),

  postPermissions: defineModal(() =>
    import('./components/PostPermissionsModal').then((module) => module.PostPermissionsModal),
  ),

  addPostMedia: defineModal(() => import('./components/AddPostMediaModal').then((module) => module.AddPostMediaModal)),

  createFavoriteCategory: defineModal(() =>
    import('./components/CreateFavoriteCategoryModal').then((module) => module.CreateFavoriteCategoryModal),
  ),

  favoriteName: defineModal(() => import('./components/FavoriteNameModal').then((module) => module.FavoriteNameModal)),

  favoriteThreads: defineModal(() =>
    import('./components/ThreadSettingsModal').then((module) => module.ThreadSettingsModal),
  ),

  showAllChannels: defineModal(() =>
    import('./components/ShowAllChannelsModal').then((module) => module.ShowAllChannelsModal),
  ),

  muteChannel: defineModal(() => import('./components/MuteChannelModal').then((module) => module.MuteChannelModal)),

  newMemberTask: defineModal(() =>
    import('./components/NewMemberTaskModal').then((module) => module.NewMemberTaskModal),
  ),

  defaultChannels: defineModal(() =>
    import('./components/DefaultChannelsModal').then((module) => module.DefaultChannelsModal),
  ),

  voiceChannelFull: defineAlert(() => ({
    title: 'Channel is full',
    subtitle: 'Sorry, this channel has the max number of people!',
  })),

  unlinkChannel: defineModal(() =>
    import('./components/UnlinkChannelModal').then((module) => module.UnlinkChannelModal),
  ),

  removeChannelLink: defineConfirm(
    ({ channel, application }: { channel: { id: string }; application: { name: string } }) => ({
      title: 'Remove Channel Link',
      subtitle: (
        <>
          Are you sure you want to stop syncing messages with <strong>{application.name}</strong>? You can set up a
          channel link again later.
        </>
      ),
      confirmText: 'Confirm',
      variant: 'primary',

      onConfirm: async (setError) => {
        try {
          await client.channels.unlinkLobby(channel.id);
        } catch (error) {
          setError('Oops! Something went wrong while trying to unlink this channel. Please try again later.');

          throw error;
        }
      },
    }),
  ),
};
