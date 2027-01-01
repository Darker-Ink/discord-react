import { MaxLength } from '@discord/core';
import { useState } from 'react';
import type { APIRole } from 'discord-api-types/v10';
import { Divider, Field, Stack, Text, TextInput, type EmojiPickerGuild, type ModalRenderProps } from 'discord-mana';
import { intl, t } from '@discord/i18n';
import { FormError, FormModalFrame, useFormSubmit } from '@/features/modals';
import { ChannelPicker } from '@/shared/components/ChannelPicker';
import type { ChannelSummary } from '@/shared/lib/channels';
import {
  getAnswerError,
  type OnboardingAnswer,
  type OnboardingQuestion,
} from '@/features/server-settings/lib/onboarding';
import { useElevatedPermissions } from '@/features/server-settings/hooks/useElevatedPermissions';
import { AnswerEmojiButton } from './AnswerEmojiButton';
import styles from './OnboardingAnswerModal.module.css';
import { RemoveButton } from './RemoveButton';
import { RiskyRoleNotice } from './RiskyRoleNotice';
import { RoleSelect } from './RoleSelect';

interface OnboardingAnswerModalProps extends ModalRenderProps {
  guildId: string;
  channels: ChannelSummary[];
  roles: APIRole[];
  emojiGuilds?: EmojiPickerGuild[];

  /** Every question of the server, in order. */
  questions: OnboardingQuestion[];

  /** The one this answer belongs to. */
  question: OnboardingQuestion;

  answer?: OnboardingAnswer;
  onSave: (answer: OnboardingAnswer) => unknown;
  onRemove?: () => void;
}

/** An answer to one of the questions new members get, with the channels and roles it gives. */
export const OnboardingAnswerModal = ({
  guildId,
  channels,
  roles,
  emojiGuilds,
  questions,
  question,
  answer,
  onSave,
  onRemove,
  ...props
}: OnboardingAnswerModalProps) => {
  const [title, setTitle] = useState(answer?.title ?? '');
  const [description, setDescription] = useState(answer?.description ?? '');
  const [channelIds, setChannelIds] = useState(answer?.channel_ids ?? []);
  const [roleIds, setRoleIds] = useState(answer?.role_ids ?? []);
  const [emoji, setEmoji] = useState(answer?.emoji ?? null);

  const getElevatedPermissions = useElevatedPermissions();

  const elevatedPermissions = roles
    .filter(({ id }) => roleIds.includes(id))
    .map(({ permissions }) => getElevatedPermissions(permissions))
    .find((names) => names.length > 0);

  const save = () => {
    const edited: OnboardingAnswer = {
      id: answer?.id ?? String(Date.now()),
      title,
      description: description || null,
      channel_ids: channelIds,
      role_ids: roleIds,
      emoji,
    };

    const errors = {
      title: title ? undefined : intl.string(t.ONBOARDING_PROMPT_OPTION_TITLE_REQUIRED),
      roles: getAnswerError(edited, question, questions),
    };

    const problem = errors.title ?? errors.roles;

    if (problem) {
      throw new FormError(problem, errors);
    }

    return onSave(edited);
  };

  const form = useFormSubmit(save, props.onClose);

  return (
    <FormModalFrame
      {...props}
      form={form}
      title={intl.formatToPlainString(t.ONBOARDING_PROMPT_OPTION_QUESTION_NUMBER, {
        index: questions.findIndex(({ id }) => id === question.id) + 1,
      })}
      subtitle={question.title || intl.string(t.ONBOARDING_PROMPT_DEFAULT_TITLE)}
      submitText={intl.string(t.SAVE)}
      actionBarInput={onRemove && <RemoveButton onRemove={onRemove} onClose={props.onClose} />}
    >
      <Stack gap={16}>
        <Stack gap={8}>
          <TextInput
            label={intl.string(t.ONBOARDING_PROMPT_OPTION_NAME_HEADER)}
            required
            autoFocus
            placeholder={intl.string(t.ONBOARDING_PROMPT_OPTION_TITLE_PLACEHOLDER)}
            maxLength={MaxLength.OnboardingAnswer}
            value={title}
            onChange={setTitle}
            errorMessage={form.fieldErrors.title}
          />

          <TextInput
            placeholder={intl.string(t.ONBOARDING_PROMPT_OPTION_DESCRIPTION_PLACEHOLDER)}
            maxLength={MaxLength.OnboardingAnswerDescription}
            value={description}
            onChange={setDescription}
          />
        </Stack>

        <Divider />

        <Field label={intl.string(t.ONBOARDING_PROMPT_OPTION_ROLES_CHANNELS_HEADER)}>
          <Stack gap={8}>
            <ChannelPicker
              multiple
              label={intl.string(t.GUILD_AUTOMOD_EXEMPTION_SEARCH_CHANNEL_PLACEHOLDER)}
              hideLabel
              channels={channels}
              value={channelIds}
              onChange={setChannelIds}
              placeholder={intl.string(t.GUILD_AUTOMOD_EXEMPTION_SEARCH_CHANNEL_PLACEHOLDER)}
              helperText={intl.string(t.ONBOARDING_PROMPT_NO_PRIVATE_CHANNELS)}
            />

            <RoleSelect
              label={intl.string(t.GUILD_AUTOMOD_EXEMPTION_SEARCH_ROLE_PLACEHOLDER)}
              hideLabel
              roles={roles.filter(({ id, managed }) => id !== guildId && !managed)}
              value={roleIds}
              onChange={setRoleIds}
              placeholder={intl.string(t.GUILD_AUTOMOD_EXEMPTION_SEARCH_ROLE_PLACEHOLDER)}
              helperText={intl.string(t.ONBOARDING_PROMPT_NO_PRIVATE_CHANNELS_SUBTEXT)}
            />
          </Stack>

          {form.fieldErrors.roles && (
            <Text variant="body-sm/normal" color="text-feedback-critical" role="alert">
              {form.fieldErrors.roles}
            </Text>
          )}

          {elevatedPermissions && <RiskyRoleNotice permissions={elevatedPermissions} />}
        </Field>

        <Divider />

        <div className={styles.emoji}>
          <Field
            label={intl.string(t.ONBOARDING_PROMPT_OPTION_EMOJI_HEADER)}
            description={intl.string(t.ONBOARDING_PROMPT_OPTION_EMOJI_SUBHEADER)}
          >
            <AnswerEmojiButton emoji={emoji} onChange={setEmoji} guildId={guildId} emojiGuilds={emojiGuilds} />
          </Field>
        </div>
      </Stack>
    </FormModalFrame>
  );
};
