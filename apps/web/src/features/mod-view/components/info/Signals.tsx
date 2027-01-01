import type { Member } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ChatWarningIcon, ClockWarningIcon, Text } from 'discord-mana';
import { InfoCard, InfoRow } from '@/features/mod-view/components/InfoRow';
import { Countdown } from '@/shared/components/Countdown';
import { isTimedOut } from '@/shared/lib/isTimedOut';
import { timeAgo } from '@/shared/lib/timeAgo';
import { InfoSection } from './InfoSection';

const ICON = { size: 'custom', width: 16, height: 16, color: 'currentColor' } as const;

/** What moderators should know first. It's only there when there's something. */
export const Signals = ({ member }: { member: Member }) => {
  const hasTimeout = isTimedOut(member);
  const unusualUntil = member.unusual_dm_activity_until;

  if (!hasTimeout && !unusualUntil) {
    return null;
  }

  return (
    <InfoSection title={intl.string(t.MEMBER_SAFETY_TABLE_HEADER_FLAGS)}>
      <InfoCard>
        {unusualUntil && (
          <InfoRow
            icon={<ChatWarningIcon {...ICON} />}
            name={intl.string(t.MEMBER_SAFETY_UNUSUAL_DM_ACTIVITY)}
            weight="semibold"
            value={<Text variant="body-sm/semibold">{timeAgo(unusualUntil)}</Text>}
          />
        )}

        {hasTimeout && (
          <InfoRow
            icon={<ClockWarningIcon {...ICON} />}
            name={intl.string(t.GUILD_COMMUNICATION_DISABLED_ON_MEMBER)}
            weight="semibold"
            value={
              <Text variant="body-sm/semibold">
                <Countdown end={Date.parse(member.communication_disabled_until!)} />
              </Text>
            }
          />
        )}
      </InfoCard>
    </InfoSection>
  );
};
