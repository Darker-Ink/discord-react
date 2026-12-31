import { useState } from 'react';
import { Checkbox, Text, TextInput, type ModalRenderProps } from 'discord-mana';
import { AccountFormModal } from '@/features/account/components/form/AccountFormModal';
import { useSubmit } from '@/features/modals';
import { startStage, updateStageTopic } from '@/features/stages/lib/actions';
import { STAGE_ARTWORK } from '@/features/stages/lib/artwork';
import { ChannelPicker } from '@/shared/components/ChannelPicker';
import type { ChannelSummary } from '@/shared/lib/channels';
import styles from './StageTopicModal.module.css';

interface StageTopicModalProps extends ModalRenderProps {
  /** The stage channels to choose from. With one there's no choice. */
  channels: ChannelSummary[];

  /** The one that's selected at first. */
  channelId: string;

  /** The topic of a stage that's live. Without it, a new stage starts. */
  topic?: string;

  /** They can mention @everyone in the channel. */
  canNotify?: boolean;

  /** Notifying everyone is off at first in big servers. */
  memberCount?: number;
}

const MAX_TOPIC_LENGTH = 120;
const BIG_SERVER = 50_000;

/** Starts a stage, or changes what it's about. */
export const StageTopicModal = ({
  channels,
  channelId: initialChannelId,
  topic: savedTopic,
  canNotify = false,
  memberCount = 0,
  ...props
}: StageTopicModalProps) => {
  const isNew = savedTopic === undefined;
  const [topic, setTopic] = useState(savedTopic ?? '');
  const [channelId, setChannelId] = useState(initialChannelId);
  const [isNotifying, setIsNotifying] = useState(memberCount <= BIG_SERVER);

  const form = useSubmit(
    () =>
      isNew
        ? startStage({ channelId, topic: topic.trim(), notifyEveryone: canNotify && isNotifying })
        : updateStageTopic(channelId, topic.trim()),
    props.onClose,
  );

  const texts = isNew
    ? {
        title: 'What will you be talking about?',
        subtitle: 'Write a topic to start your Stage.',
        submitText: 'Start Stage',
        graphic: STAGE_ARTWORK,
      }
    : { title: 'Edit Stage', subtitle: 'Change the topic', submitText: 'Save Changes' };

  return (
    <AccountFormModal
      {...props}
      {...texts}
      form={form}
      canSubmit={topic.trim() !== ''}
      actionBarInput={
        isNew && canNotify && <Checkbox label="Notify @everyone" checked={isNotifying} onChange={setIsNotifying} />
      }
    >
      <TextInput
        label="Stage Topic"
        required
        autoFocus
        autoComplete="off"
        placeholder="The debate is over: diet is better than regular"
        maxLength={MAX_TOPIC_LENGTH}
        value={topic}
        onChange={setTopic}
      />

      {isNew && channels.length > 1 && (
        <ChannelPicker label="Stage channel" required channels={channels} value={channelId} onChange={setChannelId} />
      )}

      {isNew && channels.length === 1 && (
        <Text className={styles.channel} variant="body-xs/normal">
          Your Stage will be hosted in <strong>{channels[0].name}</strong>.
        </Text>
      )}
    </AccountFormModal>
  );
};
