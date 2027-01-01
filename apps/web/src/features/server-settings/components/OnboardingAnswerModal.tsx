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
import { intl, t } from '@discord-react/intl';
import { FormModal } from '@/features/modals';
import { ChannelPicker } from '@/shared/components/ChannelPicker';
import { EmojiButton } from '@/shared/components/EmojiButton';
import type { ChannelSummary } from '@/shared/lib/channels';
import {
  getAnswerError,
  type OnboardingAnswer,
  type OnboardingQuestion,
} from '@/features/server-settings/lib/onboarding';
import { useElevatedPermissions } from '@/features/server-settings/hooks/useElevatedPermissions';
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

  const getElevatedPermissions = useElevatedPermissions();

  const elevatedPermissions = roles
    .filter(({ id }) => roleIds.includes(id))
    .map(({ permissions }) => getElevatedPermissions(permissions))
    .find((names) => names.length > 0);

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
      title={intl.formatToPlainString(t.ONBOARDING_PROMPT_OPTION_QUESTION_NUMBER, {
        index: questions.findIndex(({ id }) => id === question.id) + 1,
      })}
      subtitle={question.title || intl.string(t.ONBOARDING_PROMPT_DEFAULT_TITLE)}
      submitText={intl.string(t.SAVE)}
      canSubmit={title.trim() !== '' && !accessError}
      onSubmit={save}
      actionBarInput={answer && onRemove && <RemoveButton onRemove={onRemove} onClose={props.onClose} />}
    >
      <SettingsSection title={intl.string(t.ONBOARDING_PROMPT_OPTION_NAME_HEADER)} isRequired>
        <TextInput
          autoFocus
          placeholder={intl.string(t.ONBOARDING_PROMPT_OPTION_TITLE_PLACEHOLDER)}
          maxLength={50}
          value={title}
          onChange={setTitle}
        />

        <TextInput
          placeholder={intl.string(t.ONBOARDING_PROMPT_OPTION_DESCRIPTION_PLACEHOLDER)}
          maxLength={100}
          value={description}
          onChange={setDescription}
        />
      </SettingsSection>

      <SettingsSection title={intl.string(t.ONBOARDING_PROMPT_OPTION_ROLES_CHANNELS_HEADER)}>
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

        {hasAccess && accessError && (
          <Text variant="body-xs/normal" color="text-feedback-critical" role="alert">
            {accessError}
          </Text>
        )}

        {elevatedPermissions && (
          <InlineNotice
            type="warning"
            message={intl.formatToPlainString(t.ROLE_PROMPT_ROLE_IS_POWERFUL, {
              permissions: elevatedPermissions.join(', '),
            })}
          />
        )}
      </SettingsSection>

      <SettingsSection
        title={intl.string(t.ONBOARDING_PROMPT_OPTION_EMOJI_HEADER)}
        description={intl.string(t.ONBOARDING_PROMPT_OPTION_EMOJI_SUBHEADER)}
        trailing={
          <Stack direction="horizontal" align="center" gap={8} fullWidth={false}>
            {emoji && <TextButton text={intl.string(t.REMOVE)} variant="critical" onClick={() => setEmoji(null)} />}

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
