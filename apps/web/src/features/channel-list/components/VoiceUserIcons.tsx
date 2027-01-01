import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Badge, Tooltip } from 'discord-mana';
import type { VoiceIcon } from '@/features/channel-list/lib/voiceUserIcons';
import styles from './VoiceUsers.module.css';

interface VoiceUserIconsProps {
  icons: VoiceIcon[];
  isLive: boolean;
}

/** What someone turned on or off in a voice channel. */
export const VoiceUserIcons = ({ icons, isLive }: VoiceUserIconsProps) => (
  <div className={styles.icons}>
    {icons.map(({ label, Icon, tone }) => (
      <Tooltip key={label} text={label}>
        <Icon className={clsx(styles.icon, tone && styles[tone])} size="xs" color="currentColor" aria-label={label} />
      </Tooltip>
    ))}

    {isLive && <Badge type={{ text: intl.string(t.LIVE) }} variant="notification" />}
  </div>
);
