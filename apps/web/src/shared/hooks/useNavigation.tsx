import type { Invite } from '@discord/core';
import type { MessageActions } from 'discord-mana';
import { useCallback, useMemo } from 'react';
import { useLocation } from 'wouter';
import { openAppLink } from '@/features/apps';
import { openEditGroup } from '@/features/dms';
import { goToInvite, joinFromMessage, openInviteLink } from '@/features/invites';
import { getInviteKey } from '@/features/invites/lib/inviteText';
import { PROFILE_POPOUT } from '@/features/user-profile';
import { openThread } from '@/features/threads/lib/openThread';
import { client } from '@/shared/lib/client';
import { getChannelPath } from '@/shared/lib/routes';
import { openHeaderPopout } from './useHeaderPopout';

/** Threads that ended, or that the user isn't in, aren't loaded with the server. */
const loadThread = async (threadId: string) => {
  if (!client.stores.channels.getState().channels[threadId]) {
    client.dispatch('THREAD_UPDATE', await client.channels.fetch(threadId));
  }
};

const openInBrowser = (url: string) => void window.open(url, '_blank', 'noopener,noreferrer');

/** For buttons, like those that add an app. */
const openLink = (url: string) => {
  if (!openAppLink(url)) {
    openInBrowser(url);
  }
};

/** The file of a link that someone pasted. Its address has ended after a day. */
const openAttachment = async (url: string) => {
  openInBrowser(await client.messages.refreshAttachmentUrl(url).catch(() => url));
};

/** Goes to the channels, messages and threads that are clicked in messages. */
export const useNavigation = (channelId: string, jumpTo: (messageId: string) => void): MessageActions => {
  const [, navigate] = useLocation();

  const open = useCallback(
    (id: string | null | undefined, messageId?: string | null) => {
      const channel = client.stores.channels.getState().channels[id ?? ''];

      if (id === channelId && messageId) {
        jumpTo(messageId);
      } else if (channel) {
        navigate(getChannelPath(channel.guild_id, channel.id, messageId ?? undefined));
      }
    },
    [channelId, jumpTo, navigate],
  );

  return useMemo(
    () => ({
      openLink,
      onJumpToMessage: (reference) => open(reference.channel_id, reference.message_id),
      onOpenGuild: (guildId) => navigate(getChannelPath(guildId)),
      onAcceptInvite: joinFromMessage,
      onTransitionToInviteChannel: (invite) => goToInvite(invite as Invite),
      onOpenPins: () => openHeaderPopout('pins'),
      onViewThreads: () => openHeaderPopout('threads'),

      onOpenThread: async (threadId, { shiftKey }) => {
        await loadThread(threadId);

        const thread = client.stores.channels.getState().channels[threadId];

        if (thread) {
          openThread(thread, { isFullView: shiftKey });
        }
      },

      onEditGroup: (groupId) => {
        const group = client.stores.channels.getState().channels[groupId];

        if (group) {
          openEditGroup(group);
        }
      },

      ...PROFILE_POPOUT,

      onMarkdownInteraction: (interaction) => {
        if (interaction.type === 'channel') {
          open(interaction.channelId, interaction.messageId);
        } else if (interaction.type === 'link' && getInviteKey(interaction.href)) {
          interaction.event.preventDefault();
          void openInviteLink(interaction.href);
        } else if (interaction.type === 'link' && openAppLink(interaction.href)) {
          interaction.event.preventDefault();
        } else if (interaction.type === 'link' && (interaction.event.currentTarget as Element).localName !== 'a') {
          void openAttachment(interaction.href);
        }
      },
    }),
    [open, navigate],
  );
};
