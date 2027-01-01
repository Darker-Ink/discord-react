import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { GroupPlusIcon } from 'discord-mana';
import { useCanInviteToVoice } from '@/features/call/hooks/useCanInviteToVoice';
import { openInvite } from '@/features/invites';
import { useFullScreen } from '@/shared/hooks/useFullScreen';
import { CallButton } from './CallButton';

interface CallInviteButtonProps {
  channel: Channel;

  /** A shared screen is large. */
  isForStream: boolean;
}

/** Invites others to the voice channel. */
export const CallInviteButton = ({ channel, isForStream }: CallInviteButtonProps) => {
  const { leaveFullScreen } = useFullScreen();
  const canInvite = useCanInviteToVoice(channel);
  const { guild_id: guildId } = channel;

  return canInvite && guildId ? (
    <CallButton
      label={intl.string(isForStream ? t.INVITE_STREAM_HEADER : t.ACTIVITY_INVITE_MODAL_INVITE)}
      Icon={GroupPlusIcon}
      onClick={() => {
        leaveFullScreen();
        openInvite(guildId, channel.id);
      }}
    />
  ) : null;
};
