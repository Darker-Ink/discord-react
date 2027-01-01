import type { ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import { client } from '@/shared/lib/client';
import { DIRECT_MESSAGES } from '@discord-react/core';

interface MuteChannelModalProps extends ModalRenderProps {
  /** The app's conversation. */
  channelId: string;

  isMuted: boolean;
}

/** Turns an app's notifications off, or back on. */
export const MuteChannelModal = ({ channelId, isMuted, ...props }: MuteChannelModalProps) => (
  <FormModal
    {...props}
    title={isMuted ? 'Unmute Notifications' : 'Mute Notifications'}
    subtitle={
      isMuted
        ? 'This will unmute all message notifications from this App.'
        : 'This will mute all message notifications from this App until you turn them back on.'
    }
    submitText={isMuted ? 'Unmute' : 'Mute'}
    submitVariant={isMuted ? 'primary' : 'critical-primary'}
    cancelText={null}
    onSubmit={() => client.guilds.setChannelMuted(DIRECT_MESSAGES, channelId, !isMuted)}
  />
);
