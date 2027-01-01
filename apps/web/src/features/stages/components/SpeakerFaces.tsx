import type { Channel, VoiceParticipant } from '@discord/core';
import { Mask, Text, Tooltip } from 'discord-mana';
import { getAvatarURL } from '@/shared/lib/avatars';
import styles from './SpeakerFaces.module.css';

const MAX_FACES = 10;
const SIZE = 24;

interface SpeakerFacesProps {
  speakers: VoiceParticipant[];
  channel: Channel;
}

/** Who's on stage, in one line. */
export const SpeakerFaces = ({ speakers, channel }: SpeakerFacesProps) => {
  const shown = speakers.slice(0, speakers.length > MAX_FACES ? MAX_FACES - 1 : MAX_FACES);
  const hiddenCount = speakers.length - shown.length;

  return (
    <div className={styles.faces}>
      {shown.map(({ state, user, name }, index) => {
        const isLast = index === shown.length - 1 && hiddenCount === 0;

        return (
          user && (
            <Tooltip key={state.user_id} text={name} position="bottom">
              <Mask
                className={styles.face}
                mask={isLast ? Mask.Masks.AVATAR_DEFAULT : Mask.Masks.VOICE_USER_SUMMARY_ITEM}
                width={SIZE}
                height={SIZE}
              >
                <img
                  src={getAvatarURL(user, channel.guild_id, { size: SIZE })}
                  width={SIZE}
                  height={SIZE}
                  alt={name}
                />
              </Mask>
            </Tooltip>
          )
        );
      })}

      {hiddenCount > 0 && (
        <Text className={styles.more} variant="body-xs/medium" color="text-default">
          +{hiddenCount}
        </Text>
      )}
    </div>
  );
};
