import { MaxLength } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import { Checkbox, TextInput, type ModalRenderProps } from 'discord-mana';
import { FormModalFrame, useSubmit } from '@/features/modals';
import { startStage } from '@/features/stages/lib/stageActions';
import { STAGE_ARTWORK } from '@/shared/lib/artwork';
import { client } from '@/shared/lib/client';

interface StageTopicModalProps extends ModalRenderProps {
  channelId: string;

  /** The topic of a stage that's live. Without it, a new stage starts. */
  topic?: string;

  /** They can mention @everyone in the channel. */
  canNotify?: boolean;

  /** Notifying everyone is off at first in big servers. */
  memberCount?: number;
}

const BIG_SERVER = 50_000;

/** Starts a stage, or changes what it's about. */
export const StageTopicModal = ({
  channelId,
  topic: savedTopic,
  canNotify = false,
  memberCount = 0,
  ...props
}: StageTopicModalProps) => {
  const isNew = savedTopic === undefined;
  const [topic, setTopic] = useState(savedTopic ?? '');
  const [isNotifying, setIsNotifying] = useState(memberCount <= BIG_SERVER);

  const form = useSubmit(
    () =>
      isNew
        ? startStage(channelId, topic, canNotify && isNotifying)
        : client.stages.update(channelId, topic),
    props.onClose,
  );

  const texts = isNew
    ? {
        title: intl.string(t.START_STAGE_CHANNEL_EVENT_MODAL_TITLE),
        subtitle: intl.string(t.START_STAGE_CHANNEL_EVENT_MODAL_SUBTITLE),
        submitText: intl.string(t.START_STAGE_CHANNEL_EVENT_MODAL_BUTTON),
        graphic: STAGE_ARTWORK,
      }
    : {
        title: intl.string(t.EDIT_STAGE_CHANNEL_TITLE),
        subtitle: intl.string(t.EDIT_STAGE_SUBTITLE),
        submitText: intl.string(t.SAVE_CHANGES),
      };

  return (
    <FormModalFrame
      {...props}
      {...texts}
      // What went wrong goes under the topic.
      form={{ ...form, error: undefined }}
      canSubmit={topic !== ''}
      actionBarInput={
        isNew &&
        canNotify && (
          <Checkbox
            label={intl.string(t.GUILD_NOTIFY_MEMBERS_ENABLED_NEW_V2)}
            labelType="secondary"
            checked={isNotifying}
            onChange={setIsNotifying}
          />
        )
      }
    >
      <TextInput
        label={intl.string(t.START_STAGE_CHANNEL_EVENT_MODAL_TOPIC_LABEL)}
        required
        autoFocus
        autoComplete="off"
        placeholder={intl.string(t.START_STAGE_CHANNEL_EVENT_MODAL_TOPIC_PLACEHOLDER)}
        maxLength={MaxLength.StageTopic}
        value={topic}
        onChange={setTopic}
        error={form.error}
      />
    </FormModalFrame>
  );
};
