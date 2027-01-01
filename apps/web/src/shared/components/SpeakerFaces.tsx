import type { Channel, VoiceParticipant } from '@discord/core';
import clsx from 'clsx';
import { Mask, Text, Tooltip } from 'discord-mana';
import { getAvatarURL } from '@/shared/lib/avatars';
import styles from './SpeakerFaces.module.css';

const MAX_FACES = 10;

interface SpeakerFacesProps {
  speakers: VoiceParticipant[];
  channel: Channel;

  /** In pixels. */
  size?: number;
}

/** Who's on stage, in one line. */
export const SpeakerFaces = ({ speakers, channel, size = 24 }: SpeakerFacesProps) => {
  const shown = speakers.slice(0, speakers.length > MAX_FACES ? MAX_FACES - 1 : MAX_FACES);
  const hiddenCount = speakers.length - shown.length;

  return (
    <div className={clsx(styles.faces, size < 24 && styles.small)}>
      {shown.map(({ state, user, name }, index) => {
        const isLast = index === shown.length - 1 && hiddenCount === 0;

        return (
          user && (
            <Tooltip key={state.user_id} text={name} position="bottom">
              <Mask
                className={clsx(!isLast && styles.overlapped)}
                mask={isLast ? Mask.Masks.AVATAR_DEFAULT : Mask.Masks.VOICE_USER_SUMMARY_ITEM}
                width={size}
                height={size}
              >
                <img
                  className={styles.picture}
                  src={getAvatarURL(user, channel.guild_id, { size })}
                  width={size}
                  height={size}
                  alt={name}
                />
              </Mask>
            </Tooltip>
          )
        );
      })}

      {hiddenCount > 0 && (
        <Text className={styles.more} style={{ height: size }} variant="body-xs/medium" color="text-default">
          +{hiddenCount}
        </Text>
      )}
    </div>
  );
};
