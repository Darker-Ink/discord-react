import { MaxLength, MinLength } from '@discord/core';
import { useState } from 'react';
import { Avatar, SearchableSelect, Text, TextArea, getDefaultAvatarURL, type ModalRenderProps } from 'discord-mana';
import { intl, t } from '@discord/i18n';
import { FormModal } from '@/features/modals';
import type { Person } from '@/shared/lib/names';
import { RemoveButton } from './RemoveButton';
import { SettingsSection } from './SettingsSection';

export interface WelcomeMessage {
  author_ids: string[];
  message: string;
}

interface WelcomeMessageModalProps extends ModalRenderProps {
  /** The members who can manage the server and its roles. */
  authors: Person[];

  welcomeMessage?: WelcomeMessage | null;

  /** Null removes it. */
  onSave: (welcomeMessage: WelcomeMessage | null) => unknown;
}

const getProblem = (message: string, hasAuthor: boolean) => {
  const isTooShort = message.length < MinLength.WelcomeMessage;

  if (!message || (!isTooShort && hasAuthor)) {
    return undefined;
  }

  if (!hasAuthor) {
    return isTooShort
      ? intl.formatToPlainString(t.WELCOME_MESSAGE_VALIDATION_ERROR_AUTHOR_AND_MESSAGE, {
          minLength: MinLength.WelcomeMessage,
        })
      : intl.string(t.WELCOME_MESSAGE_VALIDATION_ERROR_AUTHOR);
  }

  return intl.formatToPlainString(t.WELCOME_MESSAGE_VALIDATION_ERROR_MESSAGE, { minLength: MinLength.WelcomeMessage });
};

/** The message new members see at the top of the server guide. */
export const WelcomeMessageModal = ({ authors, welcomeMessage, onSave, ...props }: WelcomeMessageModalProps) => {
  const [authorId, setAuthorId] = useState(welcomeMessage?.author_ids[0]);
  const [message, setMessage] = useState(welcomeMessage?.message ?? '');
  const problem = getProblem(message, !!authorId);

  return (
    <FormModal
      {...props}
      title={intl.string(t.GUILD_SETTINGS_ONBOARDING_HOME_SETTINGS_MODAL_TITLE)}
      submitText={intl.string(t.SAVE)}
      canSubmit={message !== '' && !problem}
      onSubmit={() => onSave({ author_ids: authorId ? [authorId] : [], message })}
      actionBarInput={<RemoveButton onRemove={() => onSave(null)} onClose={props.onClose} />}
    >
      <SettingsSection
        title={intl.string(t.GUILD_SETTINGS_ONBOARDING_HOME_SETTINGS_WELCOME_AUTHOR_TITLE)}
        isRequired
        description={intl.string(t.GUILD_SETTINGS_ONBOARDING_HOME_SETTINGS_WELCOME_AUTHOR_EXPLAINER)}
      >
        <SearchableSelect
          label={intl.string(t.GUILD_SETTINGS_ONBOARDING_HOME_SETTINGS_WELCOME_AUTHOR_TITLE)}
          hideLabel
          selectionMode="single"
          value={authorId}
          options={authors.map((author) => ({
            id: author.id,
            value: author.id,
            label: author.nick ?? author.username,
            leading: <Avatar size="SIZE_20" src={getDefaultAvatarURL(author, 20)} aria-hidden />,
          }))}
          onSelectionChange={(id: unknown) => setAuthorId(id as string | undefined)}
        />
      </SettingsSection>

      <SettingsSection
        title={intl.string(t.GUILD_SETTINGS_ONBOARDING_HOME_SETTINGS_WELCOME_MESSAGE_INPUT_HEADER)}
        description={intl.format(t.GUILD_SETTINGS_ONBOARDING_HOME_SETTINGS_WELCOME_DESCRIPTION_TIP, {})}
      >
        <TextArea
          aria-label={intl.string(t.GUILD_SETTINGS_ONBOARDING_HOME_SETTINGS_WELCOME_MESSAGE_INPUT_HEADER)}
          placeholder={intl.string(t.GUILD_SETTINGS_ONBOARDING_HOME_SETTINGS_WELCOME_PLACEHOLDER)}
          maxLength={MaxLength.WelcomeMessage}
          value={message}
          onChange={setMessage}
        />

        {problem && (
          <Text variant="body-xs/normal" color="text-feedback-critical" role="alert">
            {problem}
          </Text>
        )}
      </SettingsSection>
    </FormModal>
  );
};
