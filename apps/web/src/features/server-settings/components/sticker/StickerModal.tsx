import { MinLength, ExpressionLimits } from '@discord/core';
import { useState } from 'react';
import {
  Stack,
  Text,
  TextArea,
  TextInput,
  showToast,
  type EmojiPickerGuild,
  type ModalRenderProps,
} from 'discord-mana';
import { StickerFormatType, type APIGuild, type APISticker } from 'discord-api-types/v10';
import { intl, t } from '@discord/i18n';
import { FormModalFrame, useSubmit } from '@/features/modals';
import { FileDropField } from '@/shared/components/FileDropField';
import { useObjectUrl } from '@/shared/hooks/useObjectUrl';
import { RelatedEmojiField } from '@/features/server-settings/components/RelatedEmojiField';
import type { RelatedEmoji } from '@/features/server-settings/lib/relatedEmoji';
import {
  LOTTIE_EXTENSION,
  STICKER_EXTENSIONS,
  isLottieFile,
  prepareSticker,
  formatStickerLimit,
} from '@/features/server-settings/lib/stickerFile';
import { client } from '@/shared/lib/client';
import { StickerPreview } from './StickerPreview';

interface StickerModalProps extends ModalRenderProps {
  guild: Pick<APIGuild, 'id' | 'features'>;

  /** The sticker to change. */
  sticker?: Pick<APISticker, 'id' | 'name' | 'description' | 'tags' | 'format_type'>;

  emojiGuilds?: EmojiPickerGuild[];
}

type StickerFile = Pick<APISticker, 'id' | 'format_type'>;

const getExtension = ({ format_type }: StickerFile) => {
  if (format_type === StickerFormatType.Lottie) {
    return LOTTIE_EXTENSION;
  }

  if (format_type === StickerFormatType.GIF) {
    return 'gif';
  }

  // Still pictures come in a smaller format than they were uploaded in.
  return format_type === StickerFormatType.APNG ? 'png' : 'webp';
};

const getStickerUrl = (sticker: StickerFile) => {
  if (sticker.format_type === StickerFormatType.Lottie) {
    return `https://discord.com/stickers/${sticker.id}.json`;
  }

  return `https://media.discordapp.net/stickers/${sticker.id}.${getExtension(sticker)}?size=320`;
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
  const [fileError, setFileError] = useState<string>();
  const fileUrl = useObjectUrl(file ?? undefined);

  const canUploadLottie = guild.features.some((feature) => feature === 'VERIFIED' || feature === 'PARTNERED');

  const hasDescription = !description || description.length >= MinLength.StickerDescription;

  const canSubmit =
    !!emoji && name.length >= MinLength.StickerName && hasDescription && (!!sticker || (!!file && !fileError));

  const save = async () => {
    const details = { name, description, tags: emoji?.id ?? emoji?.name ?? '' };

    if (sticker) {
      await client.expressions.updateSticker(guild.id, sticker.id, details);
    } else if (file) {
      await client.expressions.createSticker(guild.id, file, details);
      showToast({ text: intl.string(t.STICKER_UPLOAD_SUCCESS), variant: 'success' });
    }
  };

  const { error: submitError, clearError, ...form } = useSubmit(save, props.onClose);
  const error = fileError ?? submitError;

  const selectFile = (next: File) => {
    setFile(next);
    setFileError(undefined);
    clearError();
  };

  return (
    <FormModalFrame
      {...props}
      form={{ ...form, error: undefined }}
      disablesWhilePending
      title={intl.string(t.GUILD_STICKER_UPLOAD_TITLE)}
      subtitle={intl.formatToPlainString(
        canUploadLottie ? t.GUILD_STICKER_UPLOAD_DESCRIPTION : t.GUILD_STICKER_UPLOAD_DESCRIPTION_NO_LOTTIE,
        { fileSize: formatStickerLimit() },
      )}
      submitText={sticker ? intl.string(t.GUILD_STICKERS_UPDATE) : intl.string(t.UPLOAD)}
      cancelText={intl.string(t.NEVERMIND)}
      canSubmit={canSubmit}
    >
      <Stack gap={24}>
        <StickerPreview
          url={sticker ? getStickerUrl(sticker) : fileUrl}
          isLottie={sticker ? sticker.format_type === StickerFormatType.Lottie : !!file && isLottieFile(file)}
        />

        {sticker ? (
          <TextInput
            label={intl.string(t.GUILD_STICKER_UPLOAD_FILE_TITLE_BLOCKED)}
            required
            disabled
            value={`${sticker.name}.${getExtension(sticker)}`}
          />
        ) : (
          <FileDropField
            label={intl.string(t.GUILD_STICKER_UPLOAD_FILE_TITLE)}
            placeholder={intl.string(t.GUILD_STICKER_UPLOAD_FILE_PLACEHOLDER)}
            buttonText={intl.string(t.GUILD_STICKER_UPLOAD_FILE_BUTTON)}
            required
            file={file}
            onChange={selectFile}
            onError={setFileError}
            extensions={canUploadLottie ? [...STICKER_EXTENSIONS, LOTTIE_EXTENSION] : STICKER_EXTENSIONS}
            wrongTypeText={() => intl.string(t.GUILD_STICKER_UNKNOWN_MIME_TYPE)}
            sizeLimit={{
              maxSize: ExpressionLimits.StickerFile,

              tooBigText: intl.formatToPlainString(t.GUILD_STICKER_FILE_TOO_BIG, {
                maxSize: formatStickerLimit(),
              }),
            }}
            prepare={prepareSticker}
          />
        )}

        <RelatedEmojiField isRequired value={emoji} onChange={setEmoji} guildId={guild.id} emojiGuilds={emojiGuilds} />

        <TextInput
          label={intl.string(t.GUILD_STICKER_UPLOAD_NAME_TITLE)}
          required
          placeholder={intl.string(t.GUILD_STICKER_UPLOAD_NAME_PLACEHOLDER)}
          maxLength={ExpressionLimits.StickerName}
          value={name}
          onChange={setName}
        />

        <TextArea
          label={intl.string(t.GUILD_STICKER_UPLOAD_DESCRIPTION_TITLE)}
          placeholder={intl.string(t.GUILD_STICKER_UPLOAD_DESCRIPTION_PLACEHOLDER)}
          maxLength={ExpressionLimits.StickerDescription}
          value={description}
          onChange={setDescription}
          helperText={intl.string(t.GUILD_STICKER_UPLOAD_DESCRIPTION_TOOLTIP)}
        />

        {error && (
          <Text variant="body-sm/normal" color="text-feedback-critical" role="alert">
            {error}
          </Text>
        )}
      </Stack>
    </FormModalFrame>
  );
};
