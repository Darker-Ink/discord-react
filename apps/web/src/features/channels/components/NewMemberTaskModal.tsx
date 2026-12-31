import { useState, type ReactNode } from 'react';
import {
  Divider,
  Heading,
  HiddenVisually,
  RadioGroup,
  Text,
  TextButton,
  TextInput,
  type EmojiPickerGuild,
  type ModalRenderProps,
} from 'discord-mana';
import { FormModal } from '@/features/modals';
import { ChannelPicker } from '@/shared/components/ChannelPicker';
import type { ChannelSummary } from '@/shared/lib/channels';
import {
  MAX_TASK_LENGTH,
  MIN_TASK_LENGTH,
  TaskAction,
  canEveryoneDo,
  canHaveTask,
  describeChatting,
  type NewMemberTask,
} from '@/features/channels/lib/newMemberTasks';
import { TaskIconField } from './TaskIconField';
import styles from './NewMemberTaskModal.module.css';

interface NewMemberTaskModalProps extends ModalRenderProps {
  guildId: string;

  /** What the @everyone role can do in the server. */
  everyonePermissions: string;

  channels: ChannelSummary[];

  /** The task to change. */
  task?: NewMemberTask;

  /** Channels that already have a task. There's one for each. */
  usedChannelIds?: string[];

  emojiGuilds?: EmojiPickerGuild[];
  onSave: (task: NewMemberTask) => unknown;
  onDelete?: () => void;
}

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className={styles.section}>
    <Heading variant="heading-sm/semibold" color="text-strong">
      {title}

      <Text
        className={styles.required}
        tag="span"
        variant="body-md/semibold"
        color="text-feedback-critical"
        aria-hidden
      >
        *
      </Text>

      <HiddenVisually>Required</HiddenVisually>
    </Heading>

    {children}
  </div>
);

const PERMISSION_ERRORS = {
  [TaskAction.View]: 'The selected channel does not have view channel permissions for @everyone.',
  [TaskAction.Chat]: 'The selected channel does not have send message permissions for @everyone.',
};

/** Something for new members to do first, shown in the server guide. */
export const NewMemberTaskModal = ({
  guildId,
  everyonePermissions,
  channels,
  task,
  usedChannelIds = [],
  emojiGuilds,
  onSave,
  onDelete,
  ...props
}: NewMemberTaskModalProps) => {
  const [title, setTitle] = useState(task?.title ?? '');
  const [channelId, setChannelId] = useState(task?.channel_id ?? null);
  const [action, setAction] = useState(task?.action_type);
  const [picture, setPicture] = useState({ emoji: task?.emoji ?? null, icon: task?.icon ?? null });

  const channel = channels.find(({ id }) => id === channelId);

  const isAllowed = (option: TaskAction) => !channel || canEveryoneDo(option, channel, guildId, everyonePermissions);

  const availableChannels = channels.filter(
    (option) =>
      canHaveTask(option, guildId, everyonePermissions) &&
      (option.id === task?.channel_id || !usedChannelIds.includes(option.id)),
  );

  const isTooShort = title.length > 0 && title.trim().length < MIN_TASK_LENGTH;
  const isActionAllowed = action !== undefined && isAllowed(action);

  const save = () => {
    if (channelId && action !== undefined) {
      return onSave({ channel_id: channelId, action_type: action, title: title.trim(), description: '', ...picture });
    }
  };

  return (
    <FormModal
      {...props}
      title="Edit task"
      submitText="Save"
      canSubmit={title !== '' && !isTooShort && channelId !== null && isActionAllowed}
      onSubmit={save}
      actionBarInput={
        task &&
        onDelete && (
          <TextButton
            text="Remove"
            variant="critical"
            onClick={() => {
              onDelete();
              props.onClose();
            }}
          />
        )
      }
    >
      <Section title="What should the new member do?">
        <TextInput
          aria-label="What should the new member do?"
          autoFocus
          placeholder="Ex: Post a photo of your pet"
          maxLength={MAX_TASK_LENGTH}
          value={title}
          onChange={setTitle}
          error={isTooShort ? `Actions must be at least ${MIN_TASK_LENGTH} characters.` : undefined}
        />
      </Section>

      <Divider className={styles.separator} />

      <Section title="Where should they do it?">
        <ChannelPicker channels={availableChannels} value={channelId} onChange={setChannelId} />

        <Text variant="body-xs/medium" color="text-muted">
          Channels must be viewable by @everyone
        </Text>
      </Section>

      <Divider className={styles.separator} />
      <TaskIconField value={picture} onChange={setPicture} guildId={guildId} emojiGuilds={emojiGuilds} />
      <Divider className={styles.separator} />

      <Section title="This task is complete when:">
        <RadioGroup
          value={action}
          onChange={setAction}
          options={[
            { value: TaskAction.View, name: 'Member visits the channel', disabled: !isAllowed(TaskAction.View) },
            { value: TaskAction.Chat, name: describeChatting(channel), disabled: !isAllowed(TaskAction.Chat) },
          ]}
        />

        {action !== undefined && !isActionAllowed && (
          <Text variant="body-xs/normal" color="text-feedback-critical" role="alert">
            {PERMISSION_ERRORS[action]}
          </Text>
        )}
      </Section>
    </FormModal>
  );
};
