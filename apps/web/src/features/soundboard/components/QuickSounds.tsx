import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { SoundboardIcon, Text, TextButton } from 'discord-mana';
import { useSuggestedSounds } from '@/features/soundboard/hooks/useSuggestedSounds';
import styles from './QuickSounds.module.css';
import { SoundButton } from './SoundButton';

const PLACEHOLDERS = 6;

interface QuickSoundsProps {
  channel: Channel;
  onSeeAll: () => void;
}

/** A few sounds to play quickly. */
export const QuickSounds = ({ channel, onSeeAll }: QuickSoundsProps) => {
  const { isLoading, suggestions } = useSuggestedSounds(channel);

  return (
    <div className={styles.popout}>
      <div className={styles.header}>
        <div className={styles.title}>
          <SoundboardIcon size="xs" color="var(--icon-default)" />

          <Text variant="body-sm/medium" color="text-default">
            {intl.string(t.SOUNDBOARD_QUICK_ACCESS_PICKER_HEADER)}
          </Text>
        </div>

        <TextButton
          variant="primary"
          textVariant="body-sm/medium"
          text={intl.string(t.SOUNDBOARD_QUICK_ACCESS_PICKER_OPEN_FULL_PICKER)}
          onClick={onSeeAll}
        />
      </div>

      <div className={styles.sounds}>
        {isLoading
          ? Array.from({ length: PLACEHOLDERS }, (_, index) => <div key={index} className={styles.placeholder} />)
          : suggestions.map(({ sound, reason }) => (
              <SoundButton key={sound.sound_id} sound={sound} channel={channel} isDisabled={false} reason={reason} />
            ))}
      </div>
    </div>
  );
};
