import type { ReactNode } from 'react';
import { GameControllerIcon, Modal, Text, type ModalRenderProps } from 'discord-mana';
import { getChannelLabel, type ChannelSummary } from '@/shared/lib/channels';
import styles from './UnlinkChannelModal.module.css';

export interface LinkedApplication {
  name: string;
  iconUrl?: string;
}

interface UnlinkChannelModalProps extends ModalRenderProps {
  channel: ChannelSummary;
  application: LinkedApplication;

  /** The chat in the game. */
  chatName?: string;

  /** When it was linked. */
  linkedAt?: Date;

  /** The username of who linked it. */
  linkedBy?: string;

  /** Asks once more. This one is closed by then. */
  onContinue: () => void;
}

const Name = ({ children }: { children: ReactNode }) => (
  <Text tag="span" variant="body-md/semibold" color="text-subtle">
    {children}
  </Text>
);

const LinkDate = ({
  linkedAt,
  linkedBy,
}: Required<Pick<UnlinkChannelModalProps, 'linkedAt'>> & { linkedBy?: string }) => (
  <Text variant="body-sm/normal" color="text-subtle">
    Added {linkedBy && 'by '}
    <strong>{linkedBy}</strong> on {linkedAt.toLocaleDateString(undefined, { dateStyle: 'medium' })}
  </Text>
);

/** Shows which game a channel is linked to, before the link is removed. */
export const UnlinkChannelModal = ({
  channel,
  application,
  chatName,
  linkedAt,
  linkedBy,
  onContinue,
  onClose,
  ...props
}: UnlinkChannelModalProps) => (
  <Modal
    {...props}
    onClose={onClose}
    title="Unlink Channel"
    actions={[
      { text: 'Cancel', variant: 'secondary', onClick: onClose },
      {
        text: 'Unlink Channel',
        variant: 'critical-primary',

        onClick: () => {
          onClose();
          onContinue();
        },
      },
    ]}
  >
    <div className={styles.link}>
      <Text variant="body-md/semibold" color="text-strong">
        {getChannelLabel(channel)}
      </Text>

      <div className={styles.application}>
        {application.iconUrl ? (
          <img className={styles.icon} src={application.iconUrl} alt="" />
        ) : (
          <div className={styles.icon}>
            <GameControllerIcon size="lg" color="currentColor" />
          </div>
        )}

        <div className={styles.details}>
          <Text variant="body-md/normal" color="text-subtle">
            Linked to <Name>{chatName}</Name>
            {chatName && ' in '}
            <Name>{application.name}</Name>
          </Text>

          {linkedAt && <LinkDate linkedAt={linkedAt} linkedBy={linkedBy} />}
        </div>
      </div>
    </div>

    <Text className={styles.note} variant="body-md/medium" color="text-subtle">
      Messages stop syncing right away, but the channel and its history stay.
    </Text>
  </Modal>
);
