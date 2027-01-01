import { DAY, HOUR, MINUTE } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import { useNow } from '@/shared/hooks/useNow';

const formatCooldown = (left: number) => {
  const days = Math.floor(left / DAY);
  const hours = Math.floor((left % DAY) / HOUR);
  const minutes = Math.floor((left % HOUR) / MINUTE);

  if (days > 0) {
    return intl.format(t.PREMIUM_GUILD_COOLDOWN_AVAILABLE_COUNTDOWN_DAYS, { days });
  }

  return hours > 0
    ? intl.format(t.PREMIUM_GUILD_COOLDOWN_AVAILABLE_COUNTDOWN_HOURS, { hours, minutes })
    : intl.format(t.PREMIUM_GUILD_COOLDOWN_AVAILABLE_COUNTDOWN_MINUTES, { minutes });
};

/** How long a boost that was taken back can't be used. `end` is in milliseconds. */
export const CooldownText = ({ end }: { end: number }) => (
  <Text variant="body-sm/medium" color="text-muted">
    {formatCooldown(Math.max(0, end - useNow(end)))}
  </Text>
);
