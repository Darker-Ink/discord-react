import { getSnowflakeTime, GuildFeature, hasGuildFeature, MemberFlags, type Guild, type Member } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  BookCheckIcon,
  CheckmarkLargeBoldIcon,
  ClydeIcon,
  GroupPlusIcon,
  GuildIcon,
  GuildIconSizes,
  ShieldUserIcon,
  Text,
  XLargeBoldIcon,
} from 'discord-mana';
import { InfoCard, InfoRow } from '@/features/mod-view/components/InfoRow';
import { openModView } from '@/features/mod-view/lib/modViews';
import { InfoSection } from './InfoSection';
import { JoinMethod } from '@/shared/components/JoinMethod';
import styles from './AccountInfo.module.css';

const ICON = { size: 'custom', width: 16, height: 16 } as const;

const DATE_FORMAT = { month: 'short', day: 'numeric', year: 'numeric' } as const;

const Mark = ({ isSet }: { isSet: boolean }) =>
  isSet ? (
    <CheckmarkLargeBoldIcon {...ICON} color="var(--status-positive)" />
  ) : (
    <XLargeBoldIcon {...ICON} color="var(--icon-feedback-critical)" />
  );

const DateText = ({ date }: { date: Date | number | string }) => (
  <Text variant="body-sm/medium">{new Date(date).toLocaleDateString(intl.currentLocale, DATE_FORMAT)}</Text>
);

interface AccountInfoProps {
  guild: Guild;
  userId: string;

  /** Undefined once they left. */
  member: Member | undefined;
}

export const AccountInfo = ({ guild, userId, member }: AccountInfoProps) => {
  const flags = member?.flags ?? 0;

  const hasAgreed =
    Boolean(flags & (MemberFlags.BypassesVerification | MemberFlags.CompletedOnboarding)) || member?.pending === false;

  return (
    <InfoSection title={intl.string(t.ACCOUNT)}>
      <InfoCard>
        {member && (
          <InfoRow
            icon={<ShieldUserIcon {...ICON} />}
            name={intl.string(t.MEMBER_VERIFICATION_ACCOUNT_VERIFIED)}
            value={<Mark isSet />}
          />
        )}

        {member && hasGuildFeature(guild, GuildFeature.MemberVerificationGateEnabled) && (
          <InfoRow
            icon={<BookCheckIcon {...ICON} />}
            name={intl.string(t.GUILD_MEMBER_MOD_VIEW_AGREE_TO_RULES)}
            value={<Mark isSet={hasAgreed} />}
          />
        )}

        <InfoRow
          icon={<ClydeIcon {...ICON} color="currentColor" />}
          name={intl.string(t.GUILD_MEMBER_MOD_VIEW_DISCORD_JOIN_DATE)}
          value={<DateText date={getSnowflakeTime(userId)} />}
        />

        {member && (
          <InfoRow
            icon={<GuildIcon guild={guild} size={GuildIconSizes.SMOL} className={styles.server} />}
            name={intl.string(t.GUILD_MEMBER_MOD_VIEW_GUILD_JOIN_DATE)}
            value={member.joined_at && <DateText date={member.joined_at} />}
          />
        )}

        {member && (
          <InfoRow
            icon={<GroupPlusIcon {...ICON} />}
            name={intl.string(t.GUILD_MEMBER_MOD_VIEW_INVITE_LINK_LABEL)}
            value={<JoinMethod guild={guild} userId={userId} onInviterClick={(id) => openModView(guild.id, id)} />}
          />
        )}
      </InfoCard>
    </InfoSection>
  );
};
