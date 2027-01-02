import { intl, t } from '@discord/i18n';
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

  forumExamples: defineModal(() =>
    import('./components/ForumExamplesModal').then((module) => module.ForumExamplesModal),
  ),

  createPrivateChannel: defineModal(() =>
    import('./components/CreatePrivateChannelModal').then((module) => module.CreatePrivateChannelModal),
  ),

  /** For a private channel. */
  addMembers: defineModal(() => import('./components/AddMembersModal').then((module) => module.AddMembersModal)),

  topic: defineModal(() => import('./components/ChannelTopicModal').then((module) => module.ChannelTopicModal)),

  voiceStatus: defineModal(() => import('./components/VoiceStatusModal').then((module) => module.VoiceStatusModal)),

  followChannel: defineModal(() =>
    import('./components/FollowChannelModal').then((module) => module.FollowChannelModal),
  ),

  followed: defineModal(() => import('./components/FollowedModal').then((module) => module.FollowedModal)),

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
    title: intl.string(t.UNABLE_TO_JOIN_CHANNEL_FULL_MODAL_HEADER),
    subtitle: intl.string(t.UNABLE_TO_JOIN_CHANNEL_FULL_MODAL_BODY),
  })),

  unlinkChannel: defineModal(() =>
    import('./components/UnlinkChannelModal').then((module) => module.UnlinkChannelModal),
  ),

  cannotUnlink: defineAlert(() => ({
    title: intl.string(t.LINKED_LOBBY_STOP_SYNCING_ALERT_TITLE),
    subtitle: intl.string(t.LINKED_LOBBY_STOP_SYNCING_ALERT_TITLE_NO_PERMISSION),
  })),

  removeChannelLink: defineConfirm(
    ({ channel, application }: { channel: { id: string }; application: { name: string } }) => ({
      title: intl.string(t.LINKED_LOBBY_STOP_SYNCING_ALERT_TITLE),
      subtitle: intl.format(t.LINKED_LOBBY_STOP_SYNCING_ALERT_BODY, { applicationName: application.name }),
      confirmText: intl.string(t.CONFIRM),
      variant: 'primary',

      onConfirm: async (setError) => {
        try {
          await client.channels.unlinkLobby(channel.id);
        } catch (error) {
          setError(intl.string(t.LINKED_LOBBY_STOP_SYNCING_ERROR));

          throw error;
        }
      },
    }),
  ),
};
