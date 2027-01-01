import { getMemberDisplay, type AppliedBoost, type User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { BoostGemIcon, BoostGemSlashIcon, formatDate, NameWithRole, Text, Tooltip } from 'discord-mana';
import type { BoostPhase } from '@/features/boosts/lib/boostPhase';
import { useGuild, useMember, useUser } from '@/shared/hooks/useEntities';
import styles from './RecentBoost.module.css';

const ICONS = {
  given: { Icon: BoostGemIcon, color: 'var(--icon-muted)' },
  ending: { Icon: BoostGemSlashIcon, color: 'var(--icon-feedback-warning)' },
  over: { Icon: BoostGemSlashIcon, color: 'var(--icon-feedback-critical)' },
};

const DAY = 24 * 60 * 60 * 1000;

const getDay = (date: Date) => Math.floor((date.getTime() - date.getTimezoneOffset() * 60_000) / DAY);

/** Without the time. */
const formatDay = (date: Date) => {
  const days = getDay(new Date()) - getDay(date);

  if (days === 0) {
    return intl.string(t.TIMESTAMP_TODAY);
  }

  return days === 1 ? intl.string(t.TIMESTAMP_YESTERDAY) : formatDate(date, 'L');
};

const getText = ({ ends_at: endsAt }: AppliedBoost, { type }: BoostPhase) => {
  if (type === 'ending' && endsAt) {
    return intl.formatToPlainString(t.SYSTEM_MESSAGE_GUILD_MEMBER_BOOST_EXPIRING, { date: Date.parse(endsAt) });
  }

  return intl.string(
    type === 'over' ? t.SYSTEM_MESSAGE_GUILD_MEMBER_BOOST_EXPIRED : t.SYSTEM_MESSAGE_GUILD_MEMBER_ADDED_BOOST,
  );
};

interface RecentBoostProps {
  boost: AppliedBoost;
  phase: BoostPhase;
}

export const RecentBoost = ({ boost, phase }: RecentBoostProps) => {
  const guild = useGuild(boost.guild_id);
  const member = useMember(boost.guild_id, boost.user_id);
  const known = useUser(boost.user_id) ?? (boost.user as User | undefined);
  const display = guild && known ? getMemberDisplay(guild, known, member) : undefined;
  const name = member?.nick ?? display?.name ?? intl.string(t.UNKNOWN_USER);
  const { Icon, color } = ICONS[phase.type];

  return (
    <div className={styles.boost}>
      <Icon size="sm" color={color} />

      <span className={styles.text}>
        <Text tag="span" className={styles.name} variant="body-md/medium" lineClamp={1}>
          <Tooltip asContainer text={name} delay={1000}>
            <NameWithRole
              name={name}
              variant="body-md/semibold"
              colorString={display?.colorString}
              colorStrings={display?.colorStrings}
            />
          </Tooltip>
        </Text>

        <Text tag="span" className={styles.action} variant="body-md/normal">
          {getText(boost, phase)}
        </Text>
      </span>

      <Text tag="time" className={styles.time} variant="body-xs/medium" color="text-subtle">
        {formatDay(new Date(phase.since))}
      </Text>
    </div>
  );
};
