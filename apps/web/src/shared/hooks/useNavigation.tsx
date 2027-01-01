import type { Invite } from '@discord/core';
import type { MessageActions } from 'discord-mana';
import { useCallback, useMemo } from 'react';
import { useLocation } from 'wouter';
import { openEditGroup } from '@/features/dms';
import { COMMAND_ACTIONS } from '@/features/commands';
import { EMOJI_POPOUT } from '@/features/expression-sources';
import { goToInvite, joinFromMessage } from '@/features/invites';
import { goToChannel, LINK_ACTIONS } from '@/features/links';
import type { ChannelTarget } from '@/features/links/lib/readChannelPath';
import { PROFILE_POPOUT } from '@/features/user-profile';
import { openThread } from '@/features/threads/lib/openThread';
import { client } from '@/shared/lib/client';
import { loadChannel } from '@/shared/lib/loadChannel';
import { getChannelPath } from '@/shared/lib/routes';
import { openHeaderPopout } from './useHeaderPopout';

/** Goes to the channels, messages and threads that are clicked in messages. */
export const useNavigation = (channelId: string, jumpTo: (messageId: string) => void): MessageActions => {
  const [, navigate] = useLocation();

  const open = useCallback(
    (target: ChannelTarget) => {
      if (target.channelId === channelId && target.messageId) {
        jumpTo(target.messageId);
      } else {
        void goToChannel(target);
      }
    },
    [channelId, jumpTo],
  );

  return useMemo(
    () => ({
      ...LINK_ACTIONS,

      onJumpToMessage: (reference) => {
        open({
          guildId: reference.guild_id ?? null,
          channelId: reference.channel_id,
          messageId: reference.message_id,
        });
      },

      onOpenGuild: (guildId) => navigate(getChannelPath(guildId)),
      onAcceptInvite: joinFromMessage,
      onTransitionToInviteChannel: (invite) => goToInvite(invite as Invite),
      onOpenPins: () => openHeaderPopout('pins'),
      onViewThreads: () => openHeaderPopout('threads'),

      onOpenThread: async (threadId, { shiftKey }) => {
        const thread = await loadChannel(threadId);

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
      ...EMOJI_POPOUT,
      ...COMMAND_ACTIONS,

      onMarkdownInteraction: (interaction) => {
        if (interaction.type === 'channel') {
          open(interaction);
        } else {
          LINK_ACTIONS.onMarkdownInteraction(interaction);
        }
      },
    }),
    [open, navigate],
  );
};
