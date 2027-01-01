import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Clickable, ImagePlusIcon } from 'discord-mana';
import { useRef } from 'react';
import { addUploads } from '@/features/composer/lib/uploads';
import styles from './PostMedia.module.css';

export const AddMediaButton = ({ forum }: { forum: Channel }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <>
      <Clickable
        className={styles.button}
        aria-label={intl.string(t.CHAT_INPUT_BUTTON_UPLOAD_MEDIA)}
        onClick={() => inputRef.current?.click()}
      >
        <ImagePlusIcon size="custom" width={28} height={28} color="currentColor" />
      </Clickable>

      <input
        ref={inputRef}
        type="file"
        multiple
        hidden
        onChange={({ target }) => {
          addUploads(forum.id, [...(target.files ?? [])]);
          target.value = '';
        }}
      />
    </>
  );
};
