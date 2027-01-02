import { HeadphonesIcon, ScreenArrowIcon, StageIcon, Text, VoiceNormalIcon } from 'discord-mana';
import { LimitedAvatarPile } from '@/shared/components/AvatarPile';
import styles from './TooltipPeople.module.css';

const MAX_PEOPLE = 6;
const MAX_SPEAKERS = 3;

interface TooltipPeopleProps {
  voiceIds: string[];
  streamIds: string[];
  speakerIds?: string[];

  /** How many people listen to the speakers. */
  listenerCount?: number;
}

/** Who is on a stage, in voice, and shares their screen. */
export const TooltipPeople = ({ voiceIds, streamIds, speakerIds = [], listenerCount = 0 }: TooltipPeopleProps) => (
  <>
    {speakerIds.length > 0 && (
      <div className={styles.row}>
        <StageIcon className={styles.icon} size="custom" width={20} height={20} color="currentColor" />
        <LimitedAvatarPile userIds={speakerIds} max={MAX_SPEAKERS} />

        <div className={styles.listeners}>
          <HeadphonesIcon size="xs" color="currentColor" />

          <Text variant="body-xs/normal" color="text-default">
            {listenerCount}
          </Text>
        </div>
      </div>
    )}

    {voiceIds.length > 0 && (
      <div className={styles.row}>
        <VoiceNormalIcon className={styles.icon} size="custom" width={20} height={20} color="currentColor" />
        <LimitedAvatarPile userIds={voiceIds} max={MAX_PEOPLE} />
      </div>
    )}

    {streamIds.length > 0 && (
      <div className={styles.row}>
        <ScreenArrowIcon className={styles.icon} size="custom" width={20} height={20} color="currentColor" />
        <LimitedAvatarPile userIds={streamIds} max={MAX_PEOPLE} />
      </div>
    )}
  </>
);
