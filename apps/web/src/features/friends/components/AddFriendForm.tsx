import { MaxLength } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Button, FocusRing, Heading, Text } from 'discord-mana';
import { useId, useRef } from 'react';
import wumpus from '@/features/friends/assets/wumpus-waving.svg';
import { useAddFriendForm } from '@/features/friends/hooks/useAddFriendForm';
import { blockExtraCharacters, getMissingDigits } from '@/features/friends/lib/discriminator';
import styles from './AddFriendForm.module.css';
import { RequestNoteField } from './RequestNoteField';

export const AddFriendForm = () => {
  const id = useId();
  const rowRef = useRef<HTMLDivElement>(null);
  const { inputRef, username, changeUsername, note, setNote, canSend, error, success, submit } = useAddFriendForm();
  const placeholder = intl.string(t.POMELO_ADD_FRIEND_PLACEHOLDER);
  const missingDigits = getMissingDigits(username);

  return (
    <header className={styles.header}>
      <Heading className={styles.title} variant="heading-lg/semibold">
        {intl.string(t.ADD_FRIEND)}
      </Heading>

      <form autoComplete="off" onSubmit={submit}>
        <div className={styles.intro}>
          <Text tag="div" variant="heading-sm/medium">
            {intl.string(t.POMELO_ADD_FRIEND_DESCRIPTION)}
          </Text>

          <img className={styles.wumpus} src={wumpus} alt="" />
        </div>

        <FocusRing focusTarget={inputRef} ringTarget={rowRef} ringClassName={styles.ring}>
          <div className={clsx(styles.fields, success && styles.success, error && styles.error)}>
            <div ref={rowRef} className={styles.usernameRow}>
              <input
                ref={inputRef}
                className={styles.username}
                name="add-friend"
                maxLength={MaxLength.OldUsername}
                autoComplete="off"
                placeholder={placeholder}
                aria-label={placeholder}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? id : undefined}
                data-form-type="other"
                data-lpignore
                data-1p-ignore
                value={username}
                onChange={(event) => changeUsername(event.currentTarget.value)}
                onKeyDown={blockExtraCharacters}
              />

              {missingDigits && (
                <div className={styles.hint} aria-hidden>
                  <span className={styles.hiddenText}>{username}</span>
                  {missingDigits}
                </div>
              )}

              <Button type="submit" size="sm" text={intl.string(t.ADD_FRIEND_BUTTON)} disabled={!canSend} />
            </div>

            <RequestNoteField value={note} onChange={setNote} />
          </div>
        </FocusRing>

        {!error && !success && (
          <Text className={styles.message} variant="body-sm/normal" color="text-subtle">
            {intl.string(t.ADD_FRIEND_MESSAGE_HINT)}
          </Text>
        )}

        {error && (
          <div role="alert">
            <Text id={id} className={styles.message} variant="body-sm/normal" color="text-feedback-critical">
              {error}
            </Text>
          </div>
        )}

        <div role="status" aria-live="polite">
          {success && (
            <Text className={styles.message} variant="body-sm/normal" color="text-feedback-positive">
              {success}
            </Text>
          )}
        </div>
      </form>
    </header>
  );
};
