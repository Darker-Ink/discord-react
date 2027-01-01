import type { Channel, SoundboardSound } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import {
  ClickableContainer,
  ClockIcon,
  Emoji,
  LockIcon,
  PlayIcon,
  StarIcon,
  StarOutlineIcon,
  Text,
  Tooltip,
  WaveformIcon,
} from 'discord-mana';
import { useState } from 'react';
import { useIsSoundPlaying } from '@/features/soundboard/hooks/usePlaying';
import { setFavoriteSound } from '@/features/soundboard/lib/favoriteSounds';
import { playSound, previewSound } from '@/features/soundboard/lib/soundPlayer';
import { SoundAction } from './SoundAction';
import styles from './SoundButton.module.css';

const TOOLTIP_DELAY = 500;

interface SoundButtonProps {
  sound: SoundboardSound;
  channel: Channel | null;

  /** The user can't play anything now, like while they're deafened. */
  isDisabled: boolean;

  /** They can't play this one, but hear it. */
  isLocked?: boolean;

  /** To change whether it's a favorite. In the short list there's only the reason why the sound is there. */
  isFavorite?: boolean;

  reason?: 'favorite' | 'frequent' | null;

  /** Called in place of playing the sound. */
  onSelect?: (sound: SoundboardSound) => void;

  onHover?: () => void;
}

/** Plays a sound for everyone in the call. */
export const SoundButton = ({
  sound,
  channel,
  isDisabled,
  isLocked = false,
  isFavorite,
  reason = null,
  onSelect,
  onHover,
}: SoundButtonProps) => {
  const { sound_id: id, name, emoji_id: emojiId, emoji_name: emojiName } = sound;
  const isPlaying = useIsSoundPlaying(id);
  const [isOnAction, setOnAction] = useState(false);
  const hasEmoji = Boolean(emojiId || emojiName);
  const names = { emojiName: emojiName ?? '', soundName: name };

  const press = () => {
    if (onSelect) {
      onSelect(sound);
    } else if (channel) {
      playSound(channel.id, sound);
    }
  };

  const actionProps = {
    className: styles.actionArea,
    onMouseEnter: () => setOnAction(true),
    onMouseLeave: () => setOnAction(false),
  };

  return (
    <div className={styles.wrapper} onMouseEnter={onHover}>
      <Tooltip text={name} shouldShow={!isOnAction} delay={TOOLTIP_DELAY}>
        <ClickableContainer
          className={clsx(
            styles.sound,
            !isDisabled && !isLocked && styles.usable,
            isPlaying && styles.playing,
            onSelect && styles.choosable,
          )}
          aria-label={intl.formatToPlainString(t.SOUNDBOARD_PLAY_SOUND, names)}
          onClick={isDisabled || isLocked ? undefined : press}
        >
          <div className={clsx(styles.info, hasEmoji && styles.hasEmoji)} aria-hidden>
            {hasEmoji && <Emoji className={styles.emoji} emojiId={emojiId} emojiName={emojiName} />}

            <Text className={styles.name} variant="body-xs/medium" color={isDisabled ? 'text-muted' : 'text-default'}>
              {name}
            </Text>
          </div>

          <div className={styles.overlay}>
            <div {...actionProps}>
              <SoundAction
                label={intl.formatToPlainString(t.SOUNDBOARD_SOUND_PREVIEW_SOUND, names)}
                onClick={() => previewSound(sound)}
              >
                <WaveformIcon size="custom" width={16} height={16} color="currentColor" />
              </SoundAction>
            </div>

            {isLocked ? (
              <LockIcon className={styles.icon} size="custom" color="currentColor" />
            ) : (
              !onSelect && <PlayIcon className={styles.icon} size="custom" color="currentColor" />
            )}

            <div {...actionProps}>
              {isFavorite !== undefined && (
                <SoundAction
                  label={intl.formatToPlainString(
                    isFavorite ? t.SOUNDBOARD_SOUND_UNFAVORITE_SOUND : t.SOUNDBOARD_SOUND_FAVORITE_SOUND,
                    names,
                  )}
                  onClick={() => setFavoriteSound(sound, !isFavorite)}
                >
                  {isFavorite ? (
                    <StarIcon size="xs" color="currentColor" className={styles.favorite} />
                  ) : (
                    <StarOutlineIcon size="xs" color="currentColor" />
                  )}
                </SoundAction>
              )}

              {reason && (
                <Tooltip
                  text={intl.string(
                    reason === 'favorite' ? t.SOUNDBOARD_QUICK_ACCESS_PICKER_FAVORITE_TOOLTIP : t.FREQUENTLY_USED,
                  )}
                >
                  {reason === 'favorite' ? (
                    <StarIcon className={styles.reason} size="xs" color="currentColor" />
                  ) : (
                    <ClockIcon className={styles.reason} size="xs" color="currentColor" />
                  )}
                </Tooltip>
              )}
            </div>
          </div>
        </ClickableContainer>
      </Tooltip>
    </div>
  );
};
