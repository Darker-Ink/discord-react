import { MinLength } from '@discord/core';
import { useState } from 'react';
import { Button, CloseButton, Heading, Stack, Text, TextInput } from 'discord-mana';
import { intl, t } from '@discord/i18n';
import { useCloseGuard, useSubmit } from '@/features/modals';
import type { ServerOption } from '@/features/server-settings/components/ServerSelect';
import {
  cleanEmojiName,
  createEmojiImage,
  describeEmojiError,
  getFileEmojiName,
  type EmojiSource,
} from '@/features/server-settings/lib/emojiImage';
import { EMOJI_MODAL_KEY, discardEmoji } from '@/features/server-settings/lib/emojiModal';
import { useImageCrop } from '@/shared/components/ImageCropper';
import { EmojiCropper } from './EmojiCropper';
import styles from './EmojiEditor.module.css';
import { EmojiPreview } from './EmojiPreview';
import { EmojiServerSelect } from './EmojiServerSelect';
import { ResetEditsButton } from './ResetEditsButton';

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
  onClose: () => void;
}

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
  const crop = useImageCrop(source.file, 'emoji');
  const [name, setName] = useState(savedName ?? getFileEmojiName(source.file));
  const [guildId, setGuildId] = useState(initialGuildId);

  const requestClose = () => {
    if (crop.isEdited) {
      void discardEmoji.open({ onDiscard: onClose });
    } else {
      onClose();
    }
  };

  useCloseGuard(EMOJI_MODAL_KEY, requestClose);

  const options = servers?.map(({ freeAnimatedSlots, ...server }) => ({
    ...server,
    freeSlots: source.isAnimated ? freeAnimatedSlots : server.freeSlots,
  }));

  const getServerError = () => {
    if (options?.length === 0) {
      return intl.string(t.EMOJI_STUDIO_NO_PERMISSIONS);
    }

    return options?.find(({ id }) => id === guildId)?.freeSlots === 0
      ? intl.string(t.EMOJI_STUDIO_TOO_MANY_EMOJI)
      : undefined;
  };

  const serverError = getServerError();
  const [error, setError] = useState<string>();

  const { submit, isPending } = useSubmit(
    async () => {
      setError(undefined);

      if (guildId) {
        const image = await createEmojiImage(await crop.exportImage(), source.isAnimated);

        await onSubmit({ guildId, name, image });
      }
    },
    onSuccess,
    (caught) => setError(describeEmojiError(caught)),
  );

  const canSubmit = !!crop.layout && !!guildId && !serverError && name.length >= MinLength.EmojiName;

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
        <EmojiCropper crop={crop} disabled={isPending} />

        <header className={styles.header}>
          <CloseButton size="md" onClick={requestClose} />

          <Heading className={styles.title} variant="heading-lg/medium" color="text-strong">
            {title}
          </Heading>

          <div className={styles.reset}>
            <ResetEditsButton onReset={crop.reset} />
          </div>
        </header>
      </div>

      <aside className={styles.details}>
        <Stack gap={24}>
          <EmojiPreview crop={crop} />

          <TextInput
            label={intl.string(t.EMOJI_STUDIO_EMOJI_NAME)}
            required
            clearable
            placeholder={intl.string(t.EMOJI_STUDIO_PLACEHOLDER)}
            value={name}
            onChange={(value) => setName(cleanEmojiName(value))}
          />

          {options && (
            <EmojiServerSelect servers={options} value={guildId} onChange={setGuildId} errorMessage={serverError} />
          )}
        </Stack>

        <div className={styles.footer}>
          {crop.hasFailed && (
            <Text variant="body-sm/normal" color="text-feedback-critical" role="alert">
              {intl.format(t.EMOJI_STUDIO_LOAD_IMAGE_ERROR, {})}
            </Text>
          )}

          {error && (
            <Text variant="body-sm/normal" color="text-feedback-critical" role="alert">
              {error}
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
