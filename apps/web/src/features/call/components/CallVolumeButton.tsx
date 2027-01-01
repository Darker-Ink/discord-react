import type { RtcKind } from '@discord/core';
import { VolumeButton } from 'discord-mana';
import { useUserVolume } from '@/shared/hooks/useUserVolume';
import type { TileParticipant } from '@/features/call/lib/types';
import { fromSliderValue, MAX_SLIDER_VOLUME, toSliderValue } from '@/shared/lib/volumeScale';
import { client } from '@/shared/lib/client';
import styles from './CallVolumeButton.module.css';

/** How loud the large one is. */
export const CallVolumeButton = ({ participant }: { participant: TileParticipant }) => {
  const { userId } = participant;
  const kind: RtcKind = participant.kind === 'stream' ? 'stream' : 'voice';
  const { volume, isMuted } = useUserVolume(userId, kind);

  return (
    <VolumeButton
      className={styles.button}
      sliderClassName={styles.slider}
      iconColor="currentColor"
      value={toSliderValue(volume)}
      maxValue={MAX_SLIDER_VOLUME}
      muted={isMuted}
      onToggleMute={() => client.voice.setMuted(userId, !isMuted, kind)}
      onValueChange={(value) => {
        if (value > 0 && isMuted) {
          client.voice.setMuted(userId, false, kind);
        }

        client.voice.setVolume(userId, fromSliderValue(value), kind);
      }}
    />
  );
};
