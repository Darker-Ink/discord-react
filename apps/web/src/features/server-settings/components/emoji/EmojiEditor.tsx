import { useState } from 'react';
import { Button, CloseButton, Heading, IconButton, Stack, Text, TextInput, Tooltip, UnsendIcon } from 'discord-mana';
import { intl, t } from '@discord-react/intl';
import { useSubmit } from '@/features/modals';
import { ServerSelect, type ServerOption } from '@/features/server-settings/components/ServerSelect';
import {
  MAX_EMOJI_NAME_LENGTH,
  MIN_EMOJI_NAME_LENGTH,
  cleanEmojiName,
  createEmojiImage,
  getFileEmojiName,
  type EmojiSource,
} from '@/features/server-settings/lib/emojiImage';
import { ImageCropper, useImageCrop, type CropShape } from '@/shared/components/ImageCropper';
import styles from './EmojiEditor.module.css';
import { EmojiPreview } from './EmojiPreview';

export interface EmojiServer extends ServerOption {
  freeAnimatedSlots?: number;
}

export interface NewEmoji {
  guildId: string;
  name: string;

  /** A data URI. */
  image: string;
}

interface EmojiEditorProps {
  source: EmojiSource;
  title: string;

  /** The name it has already. */
  name?: string;

  guildId: string | null;

  /** Left out when the server can't change. */
  servers?: EmojiServer[];

  onSubmit: (emoji: NewEmoji) => unknown;
  onSuccess: () => void;

  /** They want to close it. */
  onClose: () => void;
}

/** Emoji are square, and none of the corners are cut off. */
const EMOJI_SHAPE: CropShape = { aspectRatio: 1, maxWidth: 128, outline: 'rectangle' };

export const EmojiEditor = ({
  source,
  title,
  name: savedName,
  guildId: initialGuildId,
  servers,
  onSubmit,
  onSuccess,
  onClose,
}: EmojiEditorProps) => {
  const crop = { ...useImageCrop(source.file, 'guildIcon'), shape: EMOJI_SHAPE };
  const [name, setName] = useState(savedName ?? getFileEmojiName(source.file));
  const [guildId, setGuildId] = useState(initialGuildId);

  const options = servers?.map(({ freeAnimatedSlots, ...server }) => ({
    ...server,
    freeSlots: source.isAnimated ? freeAnimatedSlots : server.freeSlots,
  }));

  const isFull = options?.find(({ id }) => id === guildId)?.freeSlots === 0;

  const { submit, isPending, error } = useSubmit(async () => {
    if (guildId) {
      const image = await createEmojiImage(await crop.exportImage(), source.isAnimated);

      await onSubmit({ guildId, name, image });
    }
  }, onSuccess);

  const canSubmit = !!crop.layout && !!guildId && !isFull && name.length >= MIN_EMOJI_NAME_LENGTH;

  return (
    <form
      className={styles.editor}
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();

        if (canSubmit) {
          void submit();
        }
      }}
    >
      <div className={styles.canvas}>
        <header className={styles.header}>
          <CloseButton size="md" onClick={onClose} />

          <Heading variant="heading-lg/medium" color="text-strong">
            {title}
          </Heading>

          <Tooltip text={intl.string(t.EMOJI_STUDIO_RESET_ACTION_TITLE)}>
            <IconButton
              type="button"
              variant="icon-only"
              icon={UnsendIcon}
              aria-label={intl.string(t.EMOJI_STUDIO_RESET_ACTION_TITLE)}
              disabled={!crop.isEdited || isPending}
              onClick={crop.reset}
            />
          </Tooltip>
        </header>

        <div className={styles.cropper}>
          <ImageCropper
            crop={crop}
            disabled={isPending}
            aria-label={intl.formatToPlainString(t.IMAGE_CROP_CONTROLS_GROUP_LABEL, { filename: source.file.name })}
          />

          <Text className={styles.hint} variant="body-sm/normal" color="text-muted">
            {intl.string(t.EMOJI_STUDIO_PAN_HINT)}
          </Text>
        </div>
      </div>

      <aside className={styles.details}>
        <Stack gap={24}>
          <EmojiPreview crop={crop} />

          <TextInput
            label={intl.string(t.EMOJI_STUDIO_EMOJI_NAME)}
            required
            autoFocus
            clearable
            placeholder={intl.string(t.EMOJI_STUDIO_PLACEHOLDER)}
            maxLength={MAX_EMOJI_NAME_LENGTH}
            value={name}
            onChange={(value) => setName(cleanEmojiName(value))}
          />

          {options && (
            <ServerSelect
              label={intl.string(t.EMOJI_STUDIO_UPLOAD_TO)}
              placeholder={intl.string(t.EMOJI_STUDIO_SELECT_SERVER)}
              formatSlots={(count) => intl.formatToPlainString(t.EMOJI_STUDIO_OPEN_SLOTS, { count })}
              servers={options}
              value={guildId}
              onChange={setGuildId}
            />
          )}
        </Stack>

        <div className={styles.footer}>
          {(error || isFull) && (
            <Text variant="body-sm/normal" color="text-feedback-critical" role="alert">
              {error ?? intl.string(t.EMOJI_STUDIO_TOO_MANY_EMOJI)}
            </Text>
          )}

          <Button
            type="submit"
            variant="primary"
            text={intl.string(t.EMOJI_STUDIO_CONFIRM)}
            fullWidth
            disabled={!canSubmit}
            loading={isPending}
          />
        </div>
      </aside>
    </form>
  );
};
