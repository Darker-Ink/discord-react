import { DIRECT_MESSAGES } from '@discord/core';
import { intl, t } from '@discord/i18n';
import type { ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import { client } from '@/shared/lib/client';

interface MuteChannelModalProps extends ModalRenderProps {
  /** The app's conversation. */
  channelId: string;

  isMuted: boolean;
}

/** Turns an app's notifications off, or back on. */
export const MuteChannelModal = ({ channelId, isMuted, ...props }: MuteChannelModalProps) => (
  <FormModal
    {...props}
    title={isMuted ? intl.string(t.UNMUTE_APP_NOTIFICATIONS) : intl.string(t.MUTE_APP_NOTIFICATIONS)}
    subtitle={isMuted ? intl.string(t.UNMUTE_APP_NOTIFICIATIONS_INFO) : intl.string(t.MUTE_APP_NOTIFICIATIONS_INFO)}
    submitText={isMuted ? intl.string(t.UNMUTE) : intl.string(t.MUTE)}
    submitVariant={isMuted ? 'primary' : 'critical-primary'}
    cancelText={null}
    focusesSubmit
    onSubmit={() => void client.guilds.updateChannelSettings(DIRECT_MESSAGES, [channelId], { muted: !isMuted })}
  />
);
