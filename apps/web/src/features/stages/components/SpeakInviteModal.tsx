import { ExpressiveModal, InlineNotice, StageIcon, type ModalRenderProps } from 'discord-mana';
import { useCloseGuard } from '@/features/message-modals/hooks/useCloseGuard';
import { useSubmit } from '@/features/modals';
import { answerSpeakInvite } from '@/features/stages/lib/actions';
import { STAGE_ARTWORK } from '@/features/stages/lib/artwork';
import { SPEAK_INVITE_KEY } from '@/features/stages/lib/speakInvite';
import type { ChannelSummary } from '@/shared/lib/channels';
import styles from './SpeakInviteModal.module.css';

interface SpeakInviteModalProps extends ModalRenderProps {
  channel: ChannelSummary;
}

/** Shown when a moderator invites them to speak. Closing it any way says no. */
export const SpeakInviteModal = ({ channel, onClose, ...props }: SpeakInviteModalProps) => {
  const accept = useSubmit(() => answerSpeakInvite(channel, true), onClose);

  const decline = () => {
    void answerSpeakInvite(channel, false);
    onClose();
  };

  useCloseGuard(SPEAK_INVITE_KEY, decline);

  return (
    <ExpressiveModal
      {...props}
      onClose={decline}
      graphic={STAGE_ARTWORK}
      title="You have been invited to speak."
      subtitle={
        <>
          Join the speakers in{' '}
          <span className={styles.channel}>
            <StageIcon size="custom" width={14} height={14} color="currentColor" />
            {channel.name}
          </span>
        </>
      }
      actions={[
        { text: 'Not Now', variant: 'secondary', onClick: decline },
        { text: 'Accept', variant: 'active', loading: accept.isPending, onClick: () => void accept.submit() },
      ]}
    >
      {accept.error && <InlineNotice type="critical" role="alert" message={accept.error} />}
    </ExpressiveModal>
  );
};
