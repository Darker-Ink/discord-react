import { useState } from 'react';
import type { APIRole } from 'discord-api-types/v10';
import {
  EmojiIntention,
  InlineNotice,
  Stack,
  Text,
  TextButton,
  TextInput,
  type EmojiPickerGuild,
  type ModalRenderProps,
} from 'discord-mana';
import { FormModal } from '@/features/modals';
import { ChannelPicker } from '@/shared/components/ChannelPicker';
import { EmojiButton } from '@/shared/components/EmojiButton';
import type { ChannelSummary } from '@/shared/lib/channels';
import {
  getAnswerError,
  type OnboardingAnswer,
  type OnboardingQuestion,
} from '@/features/server-settings/lib/onboarding';
import { hasRiskyPermissions, splitRiskyPermissions } from '@/features/server-settings/lib/riskyPermissions';
import { RemoveButton } from './RemoveButton';
import { RoleSelect } from './RoleSelect';
import { SettingsSection } from './SettingsSection';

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

  const riskyRole = roles.find(({ id, permissions }) => roleIds.includes(id) && hasRiskyPermissions(permissions));
  const hasAccess = channelIds.length > 0 || roleIds.length > 0;
  const accessError = getAnswerError({ channel_ids: channelIds, role_ids: roleIds }, question, questions);

  const save = () =>
    onSave({
      id: answer?.id ?? String(Date.now()),
      title: title.trim(),
      description: description.trim() || null,
      channel_ids: channelIds,
      role_ids: roleIds,
      emoji,
    });

  return (
    <FormModal
      {...props}
      title={`Question ${questions.findIndex(({ id }) => id === question.id) + 1}`}
      subtitle={question.title || 'What do you want to do in this community?'}
      submitText="Save"
      canSubmit={title.trim() !== '' && !accessError}
      onSubmit={save}
      actionBarInput={answer && onRemove && <RemoveButton onRemove={onRemove} onClose={props.onClose} />}
    >
      <SettingsSection title="1. Add an answer" isRequired>
        <TextInput
          aria-label="Answer"
          autoFocus
          placeholder="Enter an answer..."
          maxLength={50}
          value={title}
          onChange={setTitle}
        />

        <TextInput
          aria-label="Description"
          placeholder="Enter a description... (optional)"
          maxLength={100}
          value={description}
          onChange={setDescription}
        />
      </SettingsSection>

      <SettingsSection title="2. Assign channels and/or roles">
        <ChannelPicker
          multiple
          label="Channels"
          hideLabel
          channels={channels}
          value={channelIds}
          onChange={setChannelIds}
          placeholder="Enter channels..."
          helperText="@everyone must have View permission for channels used in answers"
        />

        <RoleSelect
          label="Roles"
          hideLabel
          roles={roles.filter(({ id, managed }) => id !== guildId && !managed)}
          value={roleIds}
          onChange={setRoleIds}
          placeholder="Enter roles..."
          helperText="Members will receive all channels granted by these roles"
        />

        {hasAccess && accessError && (
          <Text variant="body-xs/normal" color="text-feedback-critical" role="alert">
            {accessError}
          </Text>
        )}

        {riskyRole && (
          <InlineNotice
            type="warning"
            message={`This role has potentially dangerous permissions: ${splitRiskyPermissions(riskyRole.permissions).enabled.join(', ')}.`}
          />
        )}
      </SettingsSection>

      <SettingsSection
        title="3. Pick an emoji"
        description="Optional, but why not add some fun?"
        trailing={
          <Stack direction="horizontal" align="center" gap={8} fullWidth={false}>
            {emoji && <TextButton text="Remove" variant="critical" onClick={() => setEmoji(null)} />}

            <EmojiButton
              emoji={emoji ? { id: emoji.id, name: emoji.name ?? '', animated: emoji.animated } : undefined}
              pickerIntention={EmojiIntention.COMMUNITY_CONTENT}
              guildId={guildId}
              guilds={emojiGuilds}
              onSelect={({ id, name, animated }) => setEmoji({ id, name, animated })}
            />
          </Stack>
        }
      />
    </FormModal>
  );
};
