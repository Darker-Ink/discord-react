import { useState } from 'react';
import { Stack, TextArea, TextInput, showToast, type EmojiPickerGuild, type ModalRenderProps } from 'discord-mana';
import { StickerFormatType, type APIGuild, type APISticker } from 'discord-api-types/v10';
import { FormModal } from '@/features/modals';
import { FileDropField, formatMaxSize } from '@/shared/components/FileDropField';
import { useObjectUrl } from '@/shared/hooks/useObjectUrl';
import { RelatedEmojiField } from '@/features/server-settings/components/RelatedEmojiField';
import { updateSticker, uploadSticker } from '@/features/server-settings/lib/expressionActions';
import type { RelatedEmoji } from '@/features/server-settings/lib/relatedEmoji';
import {
  LOTTIE_EXTENSION,
  MAX_STICKER_SIZE,
  STICKER_EXTENSIONS,
  isLottieFile,
  prepareSticker,
} from '@/features/server-settings/lib/stickerFile';
import { StickerPreview } from './StickerPreview';

interface StickerModalProps extends ModalRenderProps {
  guild: Pick<APIGuild, 'id' | 'features'>;

  /** The sticker to change. */
  sticker?: Pick<APISticker, 'id' | 'name' | 'description' | 'tags' | 'format_type'>;

  emojiGuilds?: EmojiPickerGuild[];
}

const MIN_LENGTH = 2;
const MAX_NAME_LENGTH = 30;
const MAX_DESCRIPTION_LENGTH = 100;

const getStickerUrl = ({ id, format_type }: Pick<APISticker, 'id' | 'format_type'>) => {
  if (format_type === StickerFormatType.Lottie) {
    return `https://discord.com/stickers/${id}.json`;
  }

  return `https://media.discordapp.net/stickers/${id}.${format_type === StickerFormatType.GIF ? 'gif' : 'png'}?size=320`;
};

/** A sticker's tag is the id of a custom emoji, or a standard emoji. */
const getEmoji = (tag: string, guilds: EmojiPickerGuild[]): RelatedEmoji | null => {
  if (!/^\d+$/.test(tag)) {
    return tag ? { id: null, name: tag } : null;
  }

  const emoji = guilds.flatMap(({ emojis }) => emojis).find(({ id }) => id === tag);

  return emoji ? { id: tag, name: emoji.name, animated: emoji.animated } : null;
};

/** Uploads a sticker to a server, or changes one. */
export const StickerModal = ({ guild, sticker, emojiGuilds = [], ...props }: StickerModalProps) => {
  const [file, setFile] = useState<File | null>(null);
  const [name, setName] = useState(sticker?.name ?? '');
  const [description, setDescription] = useState(sticker?.description ?? '');
  const [emoji, setEmoji] = useState(() => getEmoji(sticker?.tags ?? '', emojiGuilds));
  const fileUrl = useObjectUrl(file ?? undefined);

  const canUploadLottie = guild.features.some((feature) => feature === 'VERIFIED' || feature === 'PARTNERED');
  const formats = canUploadLottie ? 'APNG, JPG, PNG, Lottie, or GIF' : 'APNG, JPG, PNG, or GIF';

  const hasDescription = description.trim().length !== 1;
  const canSubmit = !!emoji && name.trim().length >= MIN_LENGTH && hasDescription && (!!sticker || !!file);

  const save = async () => {
    const details = { name: name.trim(), description: description.trim(), tags: emoji?.id ?? emoji?.name ?? '' };

    if (sticker) {
      await updateSticker(guild.id, sticker.id, details);
    } else if (file) {
      await uploadSticker(guild.id, details, file);
      showToast({ text: 'Sticker uploaded', variant: 'success' });
    }
  };

  return (
    <FormModal
      {...props}
      title="Upload a file"
      subtitle={`File should be ${formats} (${formatMaxSize(MAX_STICKER_SIZE)} max)`}
      submitText={sticker ? 'Update' : 'Upload'}
      cancelText="Never Mind"
      canSubmit={canSubmit}
      onSubmit={save}
    >
      <Stack gap={16}>
        <StickerPreview
          url={sticker ? getStickerUrl(sticker) : fileUrl}
          isLottie={sticker ? sticker.format_type === StickerFormatType.Lottie : !!file && isLottieFile(file)}
        />

        {sticker ? (
          <TextInput label="File (This cannot be edited)" disabled value={sticker.name} />
        ) : (
          <FileDropField
            label="File"
            required
            file={file}
            onChange={setFile}
            extensions={canUploadLottie ? [...STICKER_EXTENSIONS, LOTTIE_EXTENSION] : STICKER_EXTENSIONS}
            maxSize={MAX_STICKER_SIZE}
            tooBigText={`That sticker was too big! Stickers must be under ${formatMaxSize(MAX_STICKER_SIZE)}.`}
            prepare={prepareSticker}
          />
        )}

        <RelatedEmojiField isRequired value={emoji} onChange={setEmoji} guildId={guild.id} emojiGuilds={emojiGuilds} />

        <TextInput
          label="Sticker Name"
          required
          autoFocus
          placeholder="ex: cat hug"
          maxLength={MAX_NAME_LENGTH}
          value={name}
          onChange={setName}
        />

        <TextArea
          label="Description"
          placeholder="See our Help Center for tips on writing sticker descriptions."
          maxLength={MAX_DESCRIPTION_LENGTH}
          value={description}
          onChange={setDescription}
          helperText="You can add a description, sometimes called alt-text, to your stickers so they’re accessible to even more people, including those who are blind or visually impaired. Good descriptions are concise, but present what’s in your stickers accurately enough to understand their context. Descriptions are optional but must be more than 1 character."
        />
      </Stack>
    </FormModal>
  );
};
