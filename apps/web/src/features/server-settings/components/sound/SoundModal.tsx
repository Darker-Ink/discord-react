import { MinLength, ExpressionLimits } from '@discord/core';
import { useMemo, useState } from 'react';
import {
  InlineNotice,
  Slider,
  Stack,
  TextInput,
  showToast,
  type EmojiPickerGuild,
  type ModalRenderProps,
} from 'discord-mana';
import { intl, t } from '@discord/i18n';
import { getSoundURL } from '@/shared/lib/cdn';
import { FormModalFrame, useFormSubmit } from '@/features/modals';
import { FileDropField } from '@/shared/components/FileDropField';
import { useEmojiGuilds } from '@/shared/hooks/useEmojiGuilds';
import { useObjectUrl } from '@/shared/hooks/useObjectUrl';
import { readDataUri } from '@/shared/lib/readDataUri';
import { RelatedEmojiField } from '@/features/server-settings/components/RelatedEmojiField';
import { ServerSelect, type ServerOption } from '@/features/server-settings/components/ServerSelect';
import { useAudioBuffer } from '@/features/server-settings/hooks/useAudioBuffer';
import {
  MAX_SOUND_LENGTH,
  SOUND_EXTENSIONS,
  cutSound,
  getMaxVolume,
  type SoundSelection,
} from '@/features/server-settings/lib/audio';
import type { RelatedEmoji } from '@/features/server-settings/lib/relatedEmoji';
import { client } from '@/shared/lib/client';
import styles from './SoundModal.module.css';
import { SoundPreview } from './SoundPreview';

export interface ServerSound {
  sound_id: string;
  name: string;
  volume: number;
  emoji_id: string | null;
  emoji_name: string | null;
}

interface SoundModalProps extends ModalRenderProps {
  /** Left out when there are servers to choose from. */
  guildId?: string;

  servers?: ServerOption[];

  /** The sound to change. */
  sound?: ServerSound;
}

const SHOWN_FIELDS = ['sound', 'name', 'emoji', 'volume'];

const getEmoji = ({ emoji_id, emoji_name }: ServerSound, guilds: EmojiPickerGuild[]): RelatedEmoji | null => {
  if (!emoji_id) {
    return emoji_name ? { id: null, name: emoji_name } : null;
  }

  const emoji = guilds.flatMap(({ emojis }) => emojis).find(({ id }) => id === emoji_id);

  return { id: emoji_id, name: emoji?.name ?? emoji_name ?? '', animated: emoji?.animated };
};

const isRightLength = ({ start, end }: SoundSelection) => end > start && end - start <= MAX_SOUND_LENGTH;

/** Uploads a sound for the soundboard, or changes one. */
export const SoundModal = ({ guildId, servers, sound, ...props }: SoundModalProps) => {
  const emojiGuilds = useEmojiGuilds();
  const [selectedGuildId, setSelectedGuildId] = useState(guildId ?? null);
  const [name, setName] = useState(sound?.name ?? '');
  const [chosenVolume, setChosenVolume] = useState(sound?.volume ?? 1);
  const [emoji, setEmoji] = useState(() => (sound ? getEmoji(sound, emojiGuilds) : null));
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string>();
  const [selection, setSelection] = useState<SoundSelection>();
  const [isUploading, setIsUploading] = useState(false);

  const fileUrl = useObjectUrl(file ?? undefined);
  const url = sound ? getSoundURL(sound.sound_id) : fileUrl;
  const { audio, error: loadError } = useAudioBuffer(url);

  // A sound that Discord has already is fine, it only couldn't be downloaded. Like Discord, its preview keeps loading.
  const audioError = sound ? undefined : loadError;

  const maxVolume = useMemo(() => (audio ? getMaxVolume(audio) : 1), [audio]);
  const volume = Math.min(chosenVolume, maxVolume);

  const range = selection ?? { start: 0, end: audio?.duration ?? 0 };
  const hasSound = !!sound || (!!audio && isRightLength(range));

  const save = async () => {
    if (!selectedGuildId) {
      return;
    }

    const details = { name, volume, emojiId: emoji?.id ?? null, emojiName: emoji?.name ?? null };

    if (sound) {
      await client.expressions.updateSound(selectedGuildId, sound.sound_id, details);
    } else if (file && audio) {
      setIsUploading(true);

      try {
        await client.expressions.createSound(selectedGuildId, await readDataUri(cutSound(file, audio, range)), details);
      } finally {
        setIsUploading(false);
      }

      showToast({ text: intl.string(t.SOUNDBOARD_UPLOAD_SUCCESS), variant: 'success' });
    }
  };

  const { error: submitError, fieldErrors, clearErrors, ...form } = useFormSubmit(save, props.onClose, SHOWN_FIELDS);
  const shownError = fileError ?? audioError ?? submitError;

  const selectFile = (next: File) => {
    setFile(next);
    setFileError(undefined);
    setSelection(undefined);
    clearErrors();
  };

  return (
    <FormModalFrame
      {...props}
      form={{ ...form, error: undefined }}
      disablesCancelWhilePending
      title={
        sound
          ? intl.string(t.SOUNDBOARD_SOUND_UPDATE_MODAL_HEADER)
          : intl.string(t.SOUNDBOARD_SOUND_UPLOAD_MODAL_HEADER)
      }
      submitText={
        sound ? intl.string(t.SOUNDBOARD_SOUND_UPLOAD_MODAL_SAVE) : intl.string(t.SOUNDBOARD_SOUND_UPLOAD_MODAL_UPLOAD)
      }
      cancelText={intl.string(t.SOUNDBOARD_SOUND_UPLOAD_MODAL_CANCEL)}
      canSubmit={!!selectedGuildId && name.length >= MinLength.SoundName && hasSound}
    >
      <Stack gap={24}>
        {shownError && <InlineNotice type="critical" role="alert" message={shownError} />}

        {servers && (
          <ServerSelect
            label={intl.string(t.SOUNDBOARD_SOUND_UPLOAD_GUILD_SELECT)}
            placeholder={intl.string(t.SOUNDBOARD_SOUND_UPLOAD_GUILD_SELECT_PLACEHOLDER)}
            formatSlots={(slots) =>
              intl.formatToPlainString(t.SOUNDBOARD_SOUND_UPLOAD_GUILD_SELECT_AVAILABLE_COUNT, { slots })
            }
            servers={servers}
            value={selectedGuildId}
            onChange={setSelectedGuildId}
          />
        )}

        {url && !audioError && (
          <SoundPreview
            key={url}
            url={url}
            audio={audio}
            volume={volume}
            disabled={isUploading}
            selection={sound ? undefined : range}
            onSelect={sound ? undefined : setSelection}
          />
        )}

        {!sound && (
          <FileDropField
            label={intl.string(t.SOUNDBOARD_SOUND_UPLOAD_MODAL_FILE)}
            placeholder={intl.string(t.SOUNDBOARD_SOUND_UPLOAD_MODAL_INPUT_PLACEHOLDER)}
            buttonText={intl.string(t.SOUNDBOARD_SOUND_UPLOAD_MODAL_BROWSE)}
            required
            file={file}
            onChange={selectFile}
            onError={setFileError}
            extensions={SOUND_EXTENSIONS}
            wrongTypeText={({ type }) =>
              intl.formatToPlainString(t.SOUNDBOARD_ERROR_INVALID_FILE_TYPE, { fileType: type })
            }
            errorMessage={fieldErrors.sound}
          />
        )}

        <div className={styles.row}>
          <TextInput
            label={intl.string(t.SOUNDBOARD_SOUND_UPLOAD_MODAL_SOUND_NAME)}
            required
            placeholder={intl.string(t.SOUNDBOARD_SOUND_UPLOAD_MODAL_SOUND_NAME)}
            maxLength={ExpressionLimits.SoundName}
            value={name}
            onChange={setName}
            errorMessage={fieldErrors.name}
          />

          <RelatedEmojiField
            value={emoji}
            onChange={setEmoji}
            errorMessage={fieldErrors.emoji}
            guildId={selectedGuildId ?? undefined}
          />
        </div>

        <Slider
          label={intl.string(t.SOUNDBOARD_SOUND_UPLOAD_MODAL_SOUND_VOLUME)}
          helperText={isUploading ? intl.string(t.SOUNDBOARD_MODAL_AUDIO_STATE_UPLOADING) : undefined}
          errorMessage={fieldErrors.volume}
          minValue={0}
          maxValue={maxVolume}
          step={0.01}
          value={volume}
          onChange={setChosenVolume}
          formatValue={(value) => `${((value / maxVolume) * 100).toFixed(0)}%`}
        />
      </Stack>
    </FormModalFrame>
  );
};
