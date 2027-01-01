import { intl, t } from '@discord/i18n';
import { Button, Text } from 'discord-mana';
import { useRef } from 'react';
import { editEmojiFiles } from '@/features/server-settings/pages/emoji/lib/uploadEmojis';
import { IMAGE_TYPES } from '@/shared/components/ImageUpload';
import styles from './EmojiUploader.module.css';

export const EmojiUploader = ({ guildId }: { guildId: string }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className={styles.uploader}>
      <Button text={intl.string(t.UPLOAD_EMOJI)} onClick={() => inputRef.current?.click()} />

      <input
        ref={inputRef}
        hidden
        multiple
        type="file"
        accept={IMAGE_TYPES}
        onChange={({ currentTarget: input }) => {
          const files = [...(input.files ?? [])];

          // Without this, picking the same file again does nothing.
          input.value = '';

          if (files.length > 0) {
            editEmojiFiles(guildId, files);
          }
        }}
      />

      <Text variant="body-xs/normal">{intl.string(t.GUILD_SETTINGS_EMOJI_DRAG_AND_DROP_NOTE)}</Text>
    </div>
  );
};
