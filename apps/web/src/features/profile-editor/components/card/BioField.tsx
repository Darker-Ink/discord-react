import { MaxLength } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import {
  ChannelTextArea,
  CircleErrorIcon,
  Clickable,
  Text,
  UserBio,
  WarningIcon,
  type ChannelTextAreaHandle,
} from 'discord-mana';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useInPlaceEditing } from '@/features/profile-editor/hooks/useInPlaceEditing';
import { pickBioPrompt } from '@/features/profile-editor/lib/bioPrompts';
import type { ProfileForm } from '@/features/profile-form/hooks/useProfileForm';
import { useQuarantineErrors } from '@/features/profile-form/hooks/useQuarantineErrors';
import { useEmojiPicker } from '@/shared/hooks/useEmojiPicker';
import { createResolvers } from '@/shared/lib/resolvers';
import styles from './BioField.module.css';

interface FieldMessageProps {
  id: string;
  text: string;
  isError: boolean;
}

const FieldMessage = ({ id, text, isError }: FieldMessageProps) => {
  const Icon = isError ? CircleErrorIcon : WarningIcon;

  return (
    <Text
      id={id}
      variant="body-xs/normal"
      color={isError ? 'text-feedback-critical' : 'text-feedback-warning'}
      className={styles.message}
      role={isError ? 'alert' : undefined}
    >
      <Icon size="xs" color="currentColor" className={isError ? styles.errorIcon : styles.warningIcon} />
      {text}
    </Text>
  );
};

/** The bio where it is on the profile. Pressing it turns it into a text field. */
export const BioField = ({ form }: { form: ProfileForm }) => {
  const { user, guildId, draft, saved, main, errors, change } = form;
  const own = draft.bio ?? saved.bio;
  const shown = own || (guildId ? main.bio : '');
  const messageId = useId();
  const placeholderId = useId();
  const previewRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<ChannelTextAreaHandle>(null);
  const [prompt] = useState(pickBioPrompt);
  const emojiPicker = useEmojiPicker();
  const resolvers = useMemo(() => createResolvers(guildId), [guildId]);
  const { bio: warning } = useQuarantineErrors(user.id, guildId, guildId !== null);

  const { isEditing, text, setText, start, commit, onKeyDown, onBlur, containerRef, buttonRef } = useInPlaceEditing({
    value: own,
    onCommit: (bio) => change({ bio: bio.trim() }),
  });

  useEffect(() => {
    if (isEditing) {
      editorRef.current?.focus();
    }
  }, [isEditing]);

  const placeholder = intl.string(guildId ? t.USER_PROFILE_EDITING_SERVER_BIO_PLACEHOLDER : prompt);

  const error =
    text.length > MaxLength.AboutMe
      ? intl.formatToPlainString(t.MAXIMUM_LENGTH_ERROR, { maxLength: MaxLength.AboutMe })
      : errors.bio;

  const message = error ?? warning;

  return (
    <div ref={containerRef} className={styles.container} onKeyDown={onKeyDown} onBlur={onBlur}>
      {isEditing ? (
        <ChannelTextArea
          type="PROFILE_BIO_INPUT"
          aria-label={intl.string(t.USER_PROFILE_EDITING_BIO)}
          aria-describedby={message && messageId}
          className={clsx(styles.field, error && styles.invalid)}
          innerClassName={styles.text}
          editorClassName={styles.editor}
          value={text}
          placeholder={placeholder}
          emojiPickerProps={emojiPicker}
          resolvers={resolvers}
          ref={editorRef}
          onChange={setText}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey && !event.defaultPrevented) {
              event.preventDefault();
              commit();
            }
          }}
        />
      ) : (
        <div
          ref={previewRef}
          className={clsx(styles.preview, error ? styles.invalidPreview : warning && styles.warnedPreview)}
          onMouseDown={(event) => event.preventDefault()}
          onClick={start}
        >
          {shown ? (
            <UserBio userBio={shown} />
          ) : (
            <Text id={placeholderId} variant="body-sm/normal" color="text-muted" className={styles.placeholder}>
              {placeholder}
            </Text>
          )}

          <Clickable
            innerRef={buttonRef}
            aria-label={intl.string(t.USER_PROFILE_EDITING_BIO_EDIT_BUTTON_LABEL)}
            aria-describedby={[!shown && placeholderId, message && messageId].filter(Boolean).join(' ') || undefined}
            aria-expanded={false}
            focusProps={{ ringTarget: previewRef }}
            onClick={(event) => {
              event.stopPropagation();
              start();
            }}
          />
        </div>
      )}

      {message && <FieldMessage id={messageId} text={message} isError={error !== undefined} />}
    </div>
  );
};
