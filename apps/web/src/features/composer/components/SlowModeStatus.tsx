import type { Channel } from '@discord-react/core';
import clsx from 'clsx';
import { Text, TimerIcon, Tooltip } from 'discord-mana';
import { useCooldown, useIsSlowModeImmune } from '@/features/composer/hooks/useSlowMode';
import { formatClock, formatDuration } from '@/features/composer/lib/formatDuration';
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

  const waiting = cooldown > 0 ? formatClock(cooldown) : 'Slowmode is enabled.';

  return (
    <Tooltip text={`Slowmode is enabled. Members can send one message every ${formatDuration(interval)}.`}>
      <div className={clsx(styles.status, isEmphasized && styles.emphasized)}>
        <TimerIcon size="xxs" color="currentColor" />

        <Text variant="body-xs/medium" color="currentColor" tabularNumbers>
          {isImmune ? 'Slowmode Immune' : waiting}
        </Text>
      </div>
    </Tooltip>
  );
};
