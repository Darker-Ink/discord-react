import type { ReactNode } from 'react';
import { Markdown, Modal, RefreshIcon, Text, markupStyles, type ModalRenderProps } from 'discord-mana';
import { getChannelIcon } from '@/shared/components/ChannelIcon';
import type { ChannelSummary } from '@/shared/lib/channels';
import { HelpLink } from '@/shared/components/ExternalLink';
import styles from './ChannelTopicModal.module.css';

const LINKED_CHANNELS_ARTICLE = '29216887858967';

interface ChannelTopicModalProps extends ModalRenderProps {
  channel: ChannelSummary & { topic?: string | null };
  rulesChannelId?: string | null;

  /** The game whose chat the channel is linked to. */
  linkedApplication?: { name: string };

  /** Without it, mentions show their ids. */
  renderTopic?: (onClose: () => void) => ReactNode;
}

/** A channel's whole topic. */
export const ChannelTopicModal = ({
  channel,
  rulesChannelId,
  linkedApplication,
  renderTopic,
  ...props
}: ChannelTopicModalProps) => (
  <Modal
    {...props}
    title="Channel Topic"
    subtitle={{ text: channel.name, leadingIcon: getChannelIcon(channel, rulesChannelId) }}
  >
    <Text className={markupStyles.markup} variant="body-md/normal" selectable>
      {renderTopic ? (
        renderTopic(() => void props.onClose())
      ) : (
        <Markdown content={channel.topic ?? ''} preset="channelTopic" />
      )}
    </Text>

    {linkedApplication && (
      <div className={styles.link}>
        <RefreshIcon className={styles.linkIcon} size="xs" color="currentColor" />

        <Text variant="body-sm/normal">
          This channel is linked to <strong>{linkedApplication.name}</strong>
          <span className={styles.separator}>•</span>
          <HelpLink article={LINKED_CHANNELS_ARTICLE}>Learn more</HelpLink>
        </Text>
      </div>
    )}
  </Modal>
);
