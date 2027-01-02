import { GuildIcon, VoiceNormalIcon } from 'discord-mana';
import type { PartyVoice } from '@/features/active-now/lib/parties';
import { PartySection } from './PartySection';
import styles from './VoiceSection.module.css';

export const VoiceSection = ({ voice: { channel, guild, userIds } }: { voice: PartyVoice }) => (
  <PartySection
    image={
      <>
        <GuildIcon className={styles.server} guild={guild} size="Small" />

        <span className={styles.badge}>
          <VoiceNormalIcon size="custom" width={10} height={10} color="currentColor" />
        </span>
      </>
    }
    title={guild.name}
    lines={[channel.name]}
    userIds={userIds}
  />
);
