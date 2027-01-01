import { intl, t } from '@discord/i18n';
import type { ReactNode } from 'react';
import { Markdown, Modal, RefreshIcon, Text, markupStyles, type ModalRenderProps } from 'discord-mana';
import { getChannelIcon } from '@/shared/components/ChannelIcon';
import type { ChannelSummary } from '@/shared/lib/channels';
import { helpArticle } from '@/shared/lib/helpArticle';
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
    title={intl.string(t.FORM_LABEL_CHANNEL_TOPIC)}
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
        <RefreshIcon className={styles.linkIcon} size="xs" />

        <Text variant="body-sm/normal">
          {intl.format(t.CHANNEL_LINKED_LOBBY_CHANNEL_TOPIC_NOTICE, {
            applicationName: linkedApplication.name,
            helpdeskArticle: helpArticle(LINKED_CHANNELS_ARTICLE),

            separatorHook: (text, key) => (
              <span key={key} className={styles.separator}>
                {text}
              </span>
            ),
          })}
        </Text>
      </div>
    )}
  </Modal>
);
