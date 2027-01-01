import { DAY, MemberFlags, type Member } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ChatWarningIcon, ChatXIcon, ClockWarningIcon, Tooltip } from 'discord-mana';
import { Countdown } from '@/shared/components/Countdown';
import { useNow } from '@/shared/hooks/useNow';
import { isTimedOut } from '@/shared/lib/isTimedOut';
import { PersonWarningIcon } from '@/features/members/components/PersonWarningIcon';
import { isSpammer } from '@/features/members/lib/isSpammer';
import styles from './SignalsCell.module.css';

const ICON = { size: 'custom', width: 20, height: 20 } as const;
const MUTED = 'var(--text-muted)';
const CRITICAL = 'var(--text-feedback-critical)';

const QUARANTINE_FLAGS =
  MemberFlags.AutomodQuarantinedBio |
  MemberFlags.AutomodQuarantinedUsernameOrGuildNickname |
  MemberFlags.AutoModQuarantinedGuildTag;

/** The time someone sent unusual messages is kept for longer. */
const UNUSUAL_MESSAGES_AGE = 2 * DAY;

/** What may be wrong with someone. */
export const SignalsCell = ({ member }: { member: Member }) => {
  const timeoutEnd = Date.parse(member.communication_disabled_until ?? '') || 0;
  const unusualUntil = Date.parse(member.unusual_dm_activity_until ?? '') || 0;
  const now = useNow(timeoutEnd);

  return (
    <div className={styles.signals}>
      {unusualUntil >= now - UNUSUAL_MESSAGES_AGE && (
        <Tooltip text={intl.string(t.MEMBER_SAFETY_UNUSUAL_DM_ACTIVITY_TOOLTIP)}>
          <ChatWarningIcon {...ICON} color={MUTED} />
        </Tooltip>
      )}

      {isTimedOut(member) && (
        <Tooltip
          aria-label={intl.string(t.MEMBER_SAFETY_COMMUNICATION_DISABLED_TOOLTIP)}
          __unsupportedReactNodeAsText={
            <div className={styles.timeout}>
              <div>{intl.string(t.MEMBER_SAFETY_COMMUNICATION_DISABLED_TOOLTIP)}</div>
              <Countdown end={timeoutEnd} />
            </div>
          }
        >
          <ClockWarningIcon {...ICON} color={CRITICAL} />
        </Tooltip>
      )}

      {isSpammer(member.user_id) && (
        <Tooltip asContainer text={intl.string(t.MEMBER_SAFETY_UNUSUAL_ACCOUNT_ACTIVITY_TOOLTIP)}>
          <PersonWarningIcon width={20} height={20} color={CRITICAL} />
        </Tooltip>
      )}

      {Boolean((member.flags ?? 0) & QUARANTINE_FLAGS) && (
        <Tooltip text={intl.string(t.MEMBER_SAFETY_QUARANTINED_USER_TOOLTIP)}>
          <ChatXIcon {...ICON} color={MUTED} />
        </Tooltip>
      )}
    </div>
  );
};
