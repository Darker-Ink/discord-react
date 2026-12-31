import { useState } from 'react';
import { SearchableSelect, TextArea, getDefaultAvatarURL, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import { getDisplayName, type Person } from '@/shared/lib/userNames';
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

const MIN_LENGTH = 7;

const PLACEHOLDER = `Hi [@username]! I made this server so that nerds like us could have a safe space to be ourselves. I've made a bunch of lifelong friends and hope you can find the same thing too. I've curated some things for you to get started with below:`;

const getProblem = (message: string, hasAuthor: boolean) => {
  const isTooShort = message.length < MIN_LENGTH;

  if (!message || (!isTooShort && hasAuthor)) {
    return undefined;
  }

  if (!hasAuthor) {
    return isTooShort
      ? `Welcome messages require both an author and a message of at least ${MIN_LENGTH} characters.`
      : 'Welcome messages require an author';
  }

  return `Welcome messages require a message of at least ${MIN_LENGTH} characters.`;
};

/** The message new members see at the top of the server guide. */
export const WelcomeMessageModal = ({ authors, welcomeMessage, onSave, ...props }: WelcomeMessageModalProps) => {
  const [authorId, setAuthorId] = useState(welcomeMessage?.author_ids[0]);
  const [message, setMessage] = useState(welcomeMessage?.message ?? '');
  const problem = getProblem(message.trim(), !!authorId);

  return (
    <FormModal
      {...props}
      title="Set up welcome sign"
      submitText="Save"
      canSubmit={message.trim() !== '' && !problem}
      onSubmit={() => onSave({ author_ids: authorId ? [authorId] : [], message: message.trim() })}
      actionBarInput={<RemoveButton onRemove={() => onSave(null)} onClose={props.onClose} />}
    >
      <SettingsSection
        title="Message Author"
        isRequired
        description="Members with permissions to manage the guild and roles."
      >
        <SearchableSelect
          label="Message Author"
          hideLabel
          selectionMode="single"
          value={authorId}
          options={authors.map((author) => ({
            id: author.id,
            value: author.id,
            label: getDisplayName(author),
            leading: { type: 'avatar', src: getDefaultAvatarURL(author, 20) },
          }))}
          onSelectionChange={(id: unknown) => setAuthorId(id as string | undefined)}
        />
      </SettingsSection>

      <SettingsSection
        title="Welcome Message"
        description={
          <>
            <strong>TIP:</strong> Use [@username] to mention the member by name.
          </>
        }
      >
        <TextArea
          aria-label="Welcome Message"
          placeholder={PLACEHOLDER}
          rows={5}
          maxLength={300}
          value={message}
          onChange={setMessage}
          errorMessage={problem}
        />
      </SettingsSection>
    </FormModal>
  );
};
