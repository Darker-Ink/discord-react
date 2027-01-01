import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { ChevronLargeRightIcon, Clickable, Heading, StackedGuildIcons, Text, tokens } from 'discord-mana';
import type { AffectedServers } from '@/features/settings/lib/affectedServers';
import { useFrequentKeys } from '@/shared/hooks/useFrequentKeys';
import styles from './AffectedServersCard.module.css';

interface AffectedServersCardProps extends AffectedServers {
  onClick?: () => void;
}

/** How many servers a change is about, and the ones the user opens the most. */
export const AffectedServersCard = ({ isRestricting, servers, onClick }: AffectedServersCardProps) => {
  const places = useFrequentKeys('place');

  const getRank = (id: string) => {
    const index = places.indexOf(id);

    return index < 0 ? places.length : index;
  };

  const sorted = servers.toSorted((a, b) => getRank(a.id) - getRank(b.id));
  const guildName = sorted[0]?.name ?? '';

  const content = (
    <>
      <div className={styles.info}>
        <Heading variant="body-md/semibold">
          {intl.format(t.ACTIVITY_PRIVACY_UPSELL_SERVER_COUNT, { count: sorted.length })}
        </Heading>

        <div className={styles.status}>
          <Text
            variant="body-sm/medium"
            color={isRestricting ? 'text-feedback-positive' : 'text-muted'}
            className={styles.state}
          >
            {intl.string(
              isRestricting ? t.ACTIVITY_PRIVACY_UPSELL_SHARING_LABEL : t.ACTIVITY_PRIVACY_UPSELL_NOT_SHARING_LABEL,
            )}
          </Text>

          <Text variant="body-sm/medium" color="text-muted" className={styles.names}>
            {intl.format(
              sorted.length > 1
                ? t.ACTIVITY_PRIVACY_UPSELL_GUILD_SUMMARY_AND_OTHERS
                : t.ACTIVITY_PRIVACY_UPSELL_GUILD_SUMMARY,
              { guildName },
            )}
          </Text>
        </div>
      </div>

      <div className={styles.trailing}>
        <StackedGuildIcons guilds={sorted} maxGuilds={3} size="Smaller" disableGuildNameTooltip />
        {onClick && <ChevronLargeRightIcon size="xs" color={tokens.colors.TEXT_SUBTLE} />}
      </div>
    </>
  );

  return onClick ? (
    <Clickable className={clsx(styles.card, styles.clickable)} onClick={onClick}>
      {content}
    </Clickable>
  ) : (
    <div className={styles.card}>{content}</div>
  );
};
