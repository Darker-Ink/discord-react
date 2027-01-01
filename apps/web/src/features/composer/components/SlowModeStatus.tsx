import type { Channel } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import clsx from 'clsx';
import { Text, TimerIcon, Tooltip } from 'discord-mana';
import { useCooldown, useIsSlowModeImmune } from '@/features/composer/hooks/useSlowMode';
import { describeSlowMode } from '@/features/composer/lib/describeSlowMode';
import { formatClock } from '@/features/composer/lib/formatDuration';
import styles from './SlowModeStatus.module.css';

interface SlowModeStatusProps {
  channel: Channel;

  /** Turns it red for someone who tried to send too early. */
  isEmphasized: boolean;
}

export const SlowModeStatus = ({ channel, isEmphasized }: SlowModeStatusProps) => {
  const { id, rate_limit_per_user: interval = 0 } = channel;
  const isImmune = useIsSlowModeImmune(id);
  const cooldown = useCooldown(channel);

  if (interval === 0) {
    return null;
  }

  const waiting = cooldown > 0 ? formatClock(cooldown) : intl.string(t.CHANNEL_SLOWMODE_DESC_SHORT);

  return (
    <Tooltip text={describeSlowMode(interval)}>
      <div className={clsx(styles.status, isEmphasized && styles.emphasized)}>
        <TimerIcon size="xxs" color="currentColor" />

        <Text variant="body-xs/medium" color="currentColor" tabularNumbers>
          {isImmune ? intl.string(t.CHANNEL_SLOWMODE_DESC_IMMUNE_VISUAL_REFRESH) : waiting}
        </Text>
      </div>
    </Tooltip>
  );
};
