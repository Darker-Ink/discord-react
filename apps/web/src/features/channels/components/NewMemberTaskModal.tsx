import { MaxLength, MinLength, NewMemberActionType } from '@discord/core';
import { intl, t } from '@discord/i18n';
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

      <HiddenVisually>{intl.string(t.REQUIRED)}</HiddenVisually>
    </Heading>

    {children}
  </div>
);

const PERMISSION_ERRORS = {
  [NewMemberActionType.View]: t.NEW_MEMBER_ACTION_VALIDATION_ERROR_TYPE_VIEW_INVALID_FOR_CHANNEL,
  [NewMemberActionType.Chat]: t.NEW_MEMBER_ACTION_VALIDATION_ERROR_TYPE_CHAT_INVALID_FOR_CHANNEL,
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

  const isAllowed = (option: NewMemberActionType) =>
    !channel || canEveryoneDo(option, channel, guildId, everyonePermissions);

  const availableChannels = channels.filter(
    (option) =>
      canHaveTask(option, guildId, everyonePermissions) &&
      (option.id === task?.channel_id || !usedChannelIds.includes(option.id)),
  );

  const isTooShort = title.length > 0 && title.trim().length < MinLength.NewMemberTask;
  const isActionAllowed = action !== undefined && isAllowed(action);

  const save = () => {
    if (channelId && action !== undefined) {
      return onSave({ channel_id: channelId, action_type: action, title: title.trim(), description: '', ...picture });
    }
  };

  return (
    <FormModal
      {...props}
      title={intl.string(t.GUILD_SETTINGS_ONBOARDING_EDIT_TASK)}
      submitText={intl.string(t.SAVE)}
      canSubmit={title !== '' && !isTooShort && channelId !== null && isActionAllowed}
      onSubmit={save}
      actionBarInput={
        task &&
        onDelete && (
          <TextButton
            text={intl.string(t.REMOVE)}
            variant="critical"
            onClick={() => {
              onDelete();
              props.onClose();
            }}
          />
        )
      }
    >
      <Section title={intl.string(t.GUILD_SETTINGS_ONBOARDING_ACTION_TITLE)}>
        <TextInput
          aria-label={intl.string(t.GUILD_SETTINGS_ONBOARDING_ACTION_TITLE)}
          placeholder={intl.string(t.GUILD_SETTINGS_ONBOARDING_ACTION_TITLE_PLACEHOLDER)}
          maxLength={MaxLength.NewMemberTask}
          value={title}
          onChange={setTitle}
          error={
            isTooShort
              ? intl.formatToPlainString(t.NEW_MEMBER_ACTION_VALIDATION_ERROR_TITLE_REQUIRED, {
                  minLength: MinLength.NewMemberTask,
                })
              : undefined
          }
        />
      </Section>

      <Divider className={styles.separator} />

      <Section title={intl.string(t.GUILD_SETTINGS_ONBOARDING_ACTION_CHANNEL)}>
        <ChannelPicker channels={availableChannels} value={channelId} onChange={setChannelId} />

        <Text variant="body-xs/medium" color="text-muted">
          {intl.string(t.GUILD_SETTINGS_ONBOARDING_ACTION_CHANNEL_EXPLAINER)}
        </Text>
      </Section>

      <Divider className={styles.separator} />
      <TaskIconField value={picture} onChange={setPicture} guildId={guildId} emojiGuilds={emojiGuilds} />
      <Divider className={styles.separator} />

      <Section title={intl.string(t.GUILD_SETTINGS_ONBOARDING_ACTION_TYPE)}>
        <RadioGroup
          value={action}
          onChange={setAction}
          options={[
            {
              value: NewMemberActionType.View,
              name: intl.string(t.GUILD_SETTINGS_ONBOARDING_ACTION_VIEW),
              disabled: !isAllowed(NewMemberActionType.View),
            },
            {
              value: NewMemberActionType.Chat,
              name: describeChatting(channel),
              disabled: !isAllowed(NewMemberActionType.Chat),
            },
          ]}
        />

        {action !== undefined && !isActionAllowed && (
          <Text variant="body-xs/normal" color="text-feedback-critical" role="alert">
            {intl.string(PERMISSION_ERRORS[action])}
          </Text>
        )}
      </Section>
    </FormModal>
  );
};
