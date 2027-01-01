import type { Channel } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { Clickable, ImagePlusIcon, MessageUploads } from 'discord-mana';
import { useRef } from 'react';
import { useStore } from 'zustand';
import {
  addUploads,
  clearUploads,
  modifyUpload,
  removeUpload,
  toggleSpoiler,
  uploadStore,
} from '@/features/composer/lib/uploads';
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

/** The files of the post that the user is writing. */
export const PostFiles = ({ forum: { id } }: { forum: Channel }) => {
  const uploads = useStore(uploadStore, (state) => state[id]);

  return (
    uploads && (
      <MessageUploads
        uploads={uploads}
        onToggleSpoiler={(uploadId) => toggleSpoiler(id, uploadId)}
        onModify={(uploadId) => modifyUpload(id, uploadId)}
        onRemove={(uploadId) => removeUpload(id, uploadId)}
        onClear={() => clearUploads(id)}
      />
    )
  );
};
