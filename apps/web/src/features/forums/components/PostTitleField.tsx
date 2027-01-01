import { MaxLength, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { FocusRing, Heading, textVariantClassNames } from 'discord-mana';
import { useEffect, useRef, type ClipboardEvent, type KeyboardEvent } from 'react';
import { addUploads } from '@/features/composer/lib/uploads';
import { usePostDraft } from '@/features/forums/hooks/usePostDraft';
import { usePostForm } from '@/features/forums/hooks/usePostForm';
import { openPostForm } from '@/features/forums/lib/openPostForm';
import { changePostForm, closePostForm } from '@/features/forums/lib/postForm';
import { FieldError } from '@/shared/components/FieldError';
import { useCanSend } from '@/shared/hooks/useCanSend';
import styles from './PostTitleField.module.css';

interface PostTitleFieldProps {
  forum: Channel;
  onFocusText: () => void;
}

/** Searches the posts while the form is closed, and is the post's title when it's open. */
export const PostTitleField = ({ forum, onFocusText }: PostTitleFieldProps) => {
  const { id } = forum;
  const ref = useRef<HTMLTextAreaElement>(null);
  const canPost = useCanSend(forum);
  const [draft] = usePostDraft(id);
  const { name, nameError, isOpen, isPreviewing, isSubmitting } = usePostForm(id);

  // A click anywhere on the closed form starts writing.
  useEffect(() => {
    if (isOpen && document.activeElement === document.body) {
      ref.current?.focus();
    }
  }, [isOpen]);

  const getPlaceholder = () => {
    if (!canPost) {
      return t.SEARCH;
    }

    return isOpen || draft !== '' ? t.FORUM_POST_TITLE_PLACEHOLDER_FOCUSED : t.FORUM_POST_TITLE_PLACEHOLDER_SEARCH;
  };

  // Without anything left in it, the form searches again once it's closed.
  const onChange = (value: string) => {
    changePostForm(id, { name: value, ...(value.trim() === '' && draft.trim() === '' && { isStarted: false }) });
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Enter') {
      event.preventDefault();

      if (isOpen && name !== '') {
        onFocusText();
      } else if (canPost && event.shiftKey) {
        openPostForm(forum);

        if (name.trim() !== '') {
          onFocusText();
        }
      }
    }

    if (event.key === 'Escape' && !isSubmitting) {
      ref.current?.blur();
      closePostForm(id);
    }
  };

  const onPaste = (event: ClipboardEvent) => {
    const files = [...event.clipboardData.files];

    if (canPost && files[0]?.type.startsWith('image/')) {
      event.preventDefault();
      addUploads(id, files.slice(0, 1));
      openPostForm(forum);
    }
  };

  if (isOpen && isPreviewing) {
    return (
      <Heading className={styles.title} variant="heading-sm/semibold">
        {name}
      </Heading>
    );
  }

  return (
    <div className={styles.field}>
      <FocusRing>
        <textarea
          ref={ref}
          className={clsx(styles.title, textVariantClassNames['heading-lg/semibold'], !isOpen && styles.collapsed)}
          rows={1}
          maxLength={MaxLength.ChannelName}
          value={name}
          placeholder={intl.string(getPlaceholder())}
          autoCorrect="off"
          onChange={({ target }) => onChange(target.value.replace(/\r\n|[\r\n]/g, ' '))}
          onBlur={() => changePostForm(id, { name: name.trim() })}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
        />
      </FocusRing>

      <FieldError error={name.trim() === '' ? nameError : null} />
    </div>
  );
};
