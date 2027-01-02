import { VoiceNormalIcon } from 'discord-mana';
import { LimitedAvatarPile } from '@/shared/components/AvatarPile';
import type { VoiceSummaryItem } from '@/features/channel-list/lib/listItems';
import styles from './VoiceSummary.module.css';

const MAX_AVATARS = 8;

interface VoiceSummaryProps extends VoiceSummaryItem {
  height: number;
}

/** Who is in the voice channels of a closed category. */
export const VoiceSummary = ({ states, height }: VoiceSummaryProps) => (
  <li className={styles.row} style={{ height }}>
    <VoiceNormalIcon className={styles.icon} size="refresh_sm" color="currentColor" />
    <LimitedAvatarPile userIds={states.map(({ user_id: id }) => id)} max={MAX_AVATARS} />
  </li>
);
