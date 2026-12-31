import { HeadphonesIcon, Text } from 'discord-mana';
import type { VoiceUsersItem } from '@/features/channel-list/lib/listItems';
import { VoiceUser } from './VoiceUser';
import styles from './VoiceUsers.module.css';

interface VoiceUsersProps extends VoiceUsersItem {
  guildId: string;
  height: number;
}

/** Who is in a voice channel. In a stage, people who only listen are counted. */
export const VoiceUsers = ({ guildId, states, audienceCount, height }: VoiceUsersProps) => (
  <li className={styles.list} style={{ height }}>
    {states.map((state) => (
      <VoiceUser key={state.user_id} guildId={guildId} state={state} />
    ))}

    {audienceCount > 0 && (
      <div className={styles.audience}>
        <div className={styles.audienceIcon}>
          <HeadphonesIcon size="xs" color="currentColor" />
        </div>

        <Text variant="body-sm/medium" color="text-muted">
          {audienceCount} in audience
        </Text>
      </div>
    )}
  </li>
);
