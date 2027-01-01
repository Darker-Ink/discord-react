import type { SoundboardSound } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Emoji, PencilIcon, Popout, Text, TrashIcon, WaveformIcon } from 'discord-mana';
import { useRef, useState } from 'react';
import { SoundAction, SoundboardMenu, SoundPicker, SoundPreviewAction } from '@/features/soundboard';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useNitroFeature } from '@/shared/hooks/useNitroFeature';
import styles from './ChosenSound.module.css';

interface ChosenSoundProps {
  sound: SoundboardSound | null;

  /** It's the one for all servers, which can only be removed there. */
  isInherited: boolean;

  onSelect: (sound: SoundboardSound | null) => void;
}

/** Choosing one needs Nitro. */
const ChangeSound = ({ onSelect }: Pick<ChosenSoundProps, 'onSelect'>) => {
  const ref = useRef<HTMLDivElement>(null);
  const [isOpen, setOpen] = useState(false);
  const canChange = useNitroFeature('entranceSounds');
  const { openContextMenu, contextMenu } = useContextMenu((props) => <SoundboardMenu {...props} guildId={undefined} />);

  const select = (sound: SoundboardSound) => {
    setOpen(false);
    onSelect(sound);
  };

  return (
    <>
      <Popout
        targetElementRef={ref}
        position="left"
        shouldShow={isOpen}
        onRequestClose={() => setOpen(false)}
        renderPopout={() => <SoundPicker channel={null} onSelect={select} onOpenVolume={openContextMenu} />}
      >
        {() => (
          <SoundAction
            ref={ref}
            label={intl.string(t.CALL_SOUNDS_SETTINGS_JOIN_SOUND_CHANGE)}
            isDisabled={!canChange}
            onClick={() => setOpen(!isOpen)}
          >
            <PencilIcon size="custom" width={20} height={20} color="currentColor" className={styles.icon} />
          </SoundAction>
        )}
      </Popout>

      {contextMenu}
    </>
  );
};

export const ChosenSound = ({ sound, isInherited, onSelect }: ChosenSoundProps) => (
  <div className={styles.box}>
    <div className={styles.side}>
      {(sound?.emoji_id ?? sound?.emoji_name) && (
        <Emoji emojiId={sound?.emoji_id} emojiName={sound?.emoji_name} className={styles.emoji} />
      )}

      <Text variant="body-md/normal" color="text-strong" className={styles.name}>
        {sound ? sound.name : intl.string(t.NONE)}

        {sound && isInherited && (
          <Text tag="span" variant="body-xs/medium" color="text-default">
            {` (${intl.string(t.CALL_SOUNDS_SETTINGS_GLOBAL_GUILD_SEARCH)})`}
          </Text>
        )}
      </Text>

      {sound ? (
        <SoundPreviewAction sound={sound} className={styles.icon} />
      ) : (
        <WaveformIcon
          size="custom"
          width={20}
          height={20}
          color="currentColor"
          className={`${styles.icon} ${styles.muted}`}
        />
      )}
    </div>

    <div className={styles.side}>
      <ChangeSound onSelect={onSelect} />

      {sound && !isInherited && (
        <SoundAction label={intl.string(t.CALL_SOUNDS_SETTINGS_JOIN_SOUND_REMOVE)} onClick={() => onSelect(null)}>
          <TrashIcon size="custom" width={20} height={20} color="var(--red-400)" className={styles.icon} />
        </SoundAction>
      )}
    </div>
  </div>
);
