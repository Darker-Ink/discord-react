import { useState } from 'react';
import { Slider, Stack, TextInput, showToast, type EmojiPickerGuild, type ModalRenderProps } from 'discord-mana';
import { intl, t } from '@discord-react/intl';
import { getSoundURL } from '@/shared/lib/cdn';
import { FormModal } from '@/features/modals';
import { FileDropField } from '@/shared/components/FileDropField';
import { useObjectUrl } from '@/shared/hooks/useObjectUrl';
import { readDataUri } from '@/shared/lib/readDataUri';
import { RelatedEmojiField } from '@/features/server-settings/components/RelatedEmojiField';
import { ServerSelect, type ServerOption } from '@/features/server-settings/components/ServerSelect';
import { useAudioBuffer } from '@/features/server-settings/hooks/useAudioBuffer';
import {
  MAX_SOUND_LENGTH,
  SOUND_EXTENSIONS,
  cutSound,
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

  emojiGuilds?: EmojiPickerGuild[];
}

const MIN_NAME_LENGTH = 2;
const MAX_NAME_LENGTH = 32;

const getEmoji = ({ emoji_id, emoji_name }: ServerSound, guilds: EmojiPickerGuild[]): RelatedEmoji | null => {
  if (!emoji_id) {
    return emoji_name ? { id: null, name: emoji_name } : null;
  }

  const emoji = guilds.flatMap(({ emojis }) => emojis).find(({ id }) => id === emoji_id);

  return { id: emoji_id, name: emoji?.name ?? emoji_name ?? '', animated: emoji?.animated };
};

const isRightLength = ({ start, end }: SoundSelection) => end > start && end - start <= MAX_SOUND_LENGTH;

/** Uploads a sound for the soundboard, or changes one. */
export const SoundModal = ({ guildId, servers, sound, emojiGuilds = [], ...props }: SoundModalProps) => {
  const [selectedGuildId, setSelectedGuildId] = useState(guildId ?? null);
  const [name, setName] = useState(sound?.name ?? '');
  const [volume, setVolume] = useState(sound?.volume ?? 1);
  const [emoji, setEmoji] = useState(() => (sound ? getEmoji(sound, emojiGuilds) : null));
  const [file, setFile] = useState<File | null>(null);
  const [selection, setSelection] = useState<SoundSelection>();
  const [isUploading, setIsUploading] = useState(false);

  const fileUrl = useObjectUrl(file ?? undefined);
  const url = sound ? getSoundURL(sound.sound_id) : fileUrl;
  const { audio, error } = useAudioBuffer(url);

  const range = selection ?? { start: 0, end: audio?.duration ?? 0 };
  const hasSound = !!sound || (!!audio && isRightLength(range));

  const selectFile = (next: File) => {
    setFile(next);
    setSelection(undefined);
  };

  const save = async () => {
    if (!selectedGuildId) {
      return;
    }

    const details = { name: name.trim(), volume, emojiId: emoji?.id ?? null, emojiName: emoji?.name ?? null };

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

  return (
    <FormModal
      {...props}
      title={
        sound
          ? intl.string(t.SOUNDBOARD_SOUND_UPDATE_MODAL_HEADER)
          : intl.string(t.SOUNDBOARD_SOUND_UPLOAD_MODAL_HEADER)
      }
      submitText={
        sound ? intl.string(t.SOUNDBOARD_SOUND_UPLOAD_MODAL_SAVE) : intl.string(t.SOUNDBOARD_SOUND_UPLOAD_MODAL_UPLOAD)
      }
      cancelText={intl.string(t.SOUNDBOARD_SOUND_UPLOAD_MODAL_CANCEL)}
      canSubmit={!!selectedGuildId && name.trim().length >= MIN_NAME_LENGTH && hasSound}
      onSubmit={save}
    >
      <Stack gap={16}>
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

        {url && !(file && error) && (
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
            extensions={SOUND_EXTENSIONS}
            errorMessage={error}
          />
        )}

        <div className={styles.row}>
          <TextInput
            label={intl.string(t.SOUNDBOARD_SOUND_UPLOAD_MODAL_SOUND_NAME)}
            required
            autoFocus
            placeholder={intl.string(t.SOUNDBOARD_SOUND_UPLOAD_MODAL_SOUND_NAME)}
            maxLength={MAX_NAME_LENGTH}
            value={name}
            onChange={setName}
          />

          <RelatedEmojiField
            value={emoji}
            onChange={setEmoji}
            guildId={selectedGuildId ?? undefined}
            emojiGuilds={emojiGuilds}
          />
        </div>

        <Slider
          label={intl.string(t.SOUNDBOARD_SOUND_UPLOAD_MODAL_SOUND_VOLUME)}
          helperText={isUploading ? intl.string(t.SOUNDBOARD_MODAL_AUDIO_STATE_UPLOADING) : undefined}
          minValue={0}
          maxValue={1}
          step={0.01}
          value={volume}
          onChange={setVolume}
          formatValue={(value) => `${Math.round(value * 100)}%`}
        />
      </Stack>
    </FormModal>
  );
};
