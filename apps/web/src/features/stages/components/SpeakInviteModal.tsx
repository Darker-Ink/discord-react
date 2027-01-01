import { intl, t } from '@discord-react/intl';
import { ExpressiveModal, InlineNotice, StageIcon, type ModalRenderProps } from 'discord-mana';
import { useCloseGuard, useSubmit } from '@/features/modals';
import { client } from '@/shared/lib/client';
import { STAGE_ARTWORK } from '@/shared/lib/artwork';
import { SPEAK_INVITE_KEY } from '@/features/stages/lib/speakInvite';
import type { ChannelSummary } from '@/shared/lib/channels';
import styles from './SpeakInviteModal.module.css';

interface SpeakInviteModalProps extends ModalRenderProps {
  channel: ChannelSummary;
}

/** Shown when a moderator invites them to speak. "Not Now" leaves the invite open, closing it says no. */
export const SpeakInviteModal = ({ channel, onClose, ...props }: SpeakInviteModalProps) => {
  const { guild_id: guildId = '' } = channel;
  const accept = useSubmit(() => client.stages.speak(guildId, channel.id), onClose);

  const decline = () => {
    void client.stages.declineInvite(guildId, channel.id);
    onClose();
  };

  useCloseGuard(SPEAK_INVITE_KEY, decline);

  const channelName = (
    <span className={styles.channel}>
      <StageIcon size="custom" width={14} height={14} color="currentColor" />
      {channel.name}
    </span>
  );

  return (
    <ExpressiveModal
      {...props}
      onClose={decline}
      graphic={STAGE_ARTWORK}
      title="You have been invited to speak."
      subtitle={<>Join the speakers in {channelName}</>}
      actions={[
        { text: intl.string(t.NOT_NOW), variant: 'secondary', onClick: onClose },
        { text: 'Accept', variant: 'active', loading: accept.isPending, onClick: () => void accept.submit() },
      ]}
    >
      {accept.error && <InlineNotice type="critical" role="alert" message={accept.error} />}
    </ExpressiveModal>
  );
};
