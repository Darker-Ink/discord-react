import { APIError, ErrorCode } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { streamerMode } from '@discord/settings';
import { Heading, InlineNotice, Text } from 'discord-mana';
import { StreamerModeNotice } from '@/features/settings';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { InsightCard } from './components/InsightCard';
import { useInsights } from './hooks/useInsights';
import styles from './InsightsPage.module.css';

/** How many people were there in the last week, and whether that's more than before. */
export const InsightsPage = () => {
  const { isBigEnough, insights } = useInsights(useOpenGuild());
  const isHidden = streamerMode.use('isOn');
  const error = insights?.error;
  const isTooSmall = !isBigEnough || (error instanceof APIError && error.code === ErrorCode.TooFewMembers);

  const hasNumbers =
    insights && [insights.visitors, insights.newMembers, insights.retention].some(({ value }) => value !== null);

  return (
    <div>
      <Heading variant="heading-lg/semibold">{intl.string(t.SERVER_INSIGHTS)}</Heading>

      <Text variant="body-sm/normal" className={styles.description}>
        {intl.format(t.GUILD_ANALYTICS_DESCRIPTION, {})}
      </Text>

      {isTooSmall && (
        <InlineNotice
          type="info"
          message={intl.string(t.GUILD_ANALYTICS_ERROR_GUILD_SIZE)}
          role={isBigEnough ? 'status' : 'none'}
        />
      )}

      {Boolean(error) && !isTooSmall && (
        <InlineNotice type="critical" message={intl.string(t.GUILD_ANALYTICS_ERROR_MESSAGE)} role="alert" />
      )}

      {isHidden && (
        <div className={styles.streamerMode}>
          <StreamerModeNotice />
        </div>
      )}

      {hasNumbers && !isHidden && (
        <div className={styles.cards}>
          <InsightCard title={t.WEEKLY_VISITORS} hint={t.VISITORS_INFO} insight={insights.visitors} />
          <InsightCard title={t.WEEKLY_COMMUNICATORS} hint={t.COMMUNICATORS_INFO} insight={insights.communicators} />
          <InsightCard title={t.WEEKLY_NEW_MEMBERS} insight={insights.newMembers} />

          <InsightCard
            title={t.WEEKLY_NEW_MEMBER_RETENTION}
            hint={t.NEW_MEMBER_RETENTION_INFO}
            insight={insights.retention}
            isPercentage
          />
        </div>
      )}
    </div>
  );
};
