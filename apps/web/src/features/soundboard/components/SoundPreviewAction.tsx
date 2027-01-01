import { getUserSetting, type SoundboardSound } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { WaveformIcon } from 'discord-mana';
import { previewSound } from '@/features/soundboard/lib/soundPlayer';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { SoundAction } from './SoundAction';

interface SoundPreviewActionProps {
  sound: SoundboardSound;
  className?: string;
}

/** Plays a sound for the user alone. */
export const SoundPreviewAction = ({ sound, className }: SoundPreviewActionProps) => {
  const isSilent = useClientStore(
    'userSettings',
    ({ settings }) => getUserSetting(settings, 'soundboard').volume === 0,
  );

  const label = isSilent
    ? intl.string(t.SOUNDBOARD_SOUND_PREVIEW_SOUND_LOW_VOLUME)
    : intl.formatToPlainString(t.SOUNDBOARD_SOUND_PREVIEW_SOUND, {
        emojiName: sound.emoji_name ?? '',
        soundName: sound.name,
      });

  return (
    <SoundAction label={label} onClick={() => previewSound(sound)}>
      <WaveformIcon size="custom" width={20} height={20} color="currentColor" className={className} />
    </SoundAction>
  );
};
