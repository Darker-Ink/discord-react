import { intl, t } from '@discord/i18n';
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

const renderName = (text: ReactNode, key: string) => (
  <Text key={key} tag="span" variant="body-md/semibold" color="text-subtle">
    {text}
  </Text>
);

const describeLink = (linkedAtDate: Date, username?: string) => {
  return username
    ? intl.format(t.LINKED_LOBBY_LINKED_BY, { username, linkedAtDate })
    : intl.formatToPlainString(t.LINKED_LOBBY_LINKED_ON, { linkedAtDate });
};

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
    title={intl.string(t.LINKED_LOBBY_UNLINK_CHANNEL)}
    actions={[
      { text: intl.string(t.CANCEL), variant: 'secondary', onClick: onClose },
      {
        text: intl.string(t.LINKED_LOBBY_UNLINK_CHANNEL),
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
            {chatName
              ? intl.format(t.LINKED_LOBBY_LINKED_TO_CHAT_IN_APPLICATION, {
                  chatName,
                  applicationName: application.name,
                  chatHook: renderName,
                  applicationHook: renderName,
                })
              : intl.format(t.LINKED_LOBBY_LINKED_TO_APPLICATION, {
                  applicationName: application.name,
                  applicationHook: renderName,
                })}
          </Text>

          {linkedAt && (
            <Text variant="body-sm/normal" color="text-subtle">
              {describeLink(linkedAt, linkedBy)}
            </Text>
          )}
        </div>
      </div>
    </div>

    <Text className={styles.note} variant="body-md/medium" color="text-subtle">
      {intl.string(t.LINKED_LOBBY_UNLINK_CHANNEL_BODY)}
    </Text>
  </Modal>
);
