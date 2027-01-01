import { intl, t } from '@discord/i18n';
import { ChevronLargeRightIcon, Clickable, Heading, Text, tokens } from 'discord-mana';
import { useMemo } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { sortByUse, type SharingChange } from '@/features/settings/lib/activitySharing';
import { GuildFaces } from './GuildFaces';
import styles from './SharingChangeCard.module.css';

interface SharingChangeCardProps {
  change: SharingChange;
  onClick: () => void;
}

/** The servers that start or stop seeing what the user is playing. */
export const SharingChangeCard = ({ change: { isRestricting, guildIds }, onClick }: SharingChangeCardProps) => {
  const sortedIds = useMemo(() => sortByUse(guildIds), [guildIds]);
  const guilds = useClientStore('guilds', (state) => sortedIds.flatMap((id) => state.guilds[id] ?? []));

  const summary =
    guilds.length > 1 ? t.ACTIVITY_PRIVACY_UPSELL_GUILD_SUMMARY_AND_OTHERS : t.ACTIVITY_PRIVACY_UPSELL_GUILD_SUMMARY;

  return (
    <Clickable className={styles.card} onClick={onClick}>
      <div className={styles.info}>
        <Heading variant="body-md/semibold">
          {intl.format(t.ACTIVITY_PRIVACY_UPSELL_SERVER_COUNT, { count: guilds.length })}
        </Heading>

        <div className={styles.status}>
          <Text
            variant="body-sm/medium"
            color={isRestricting ? 'text-feedback-positive' : 'text-muted'}
            className={styles.label}
          >
            {intl.string(
              isRestricting ? t.ACTIVITY_PRIVACY_UPSELL_SHARING_LABEL : t.ACTIVITY_PRIVACY_UPSELL_NOT_SHARING_LABEL,
            )}
          </Text>

          <Text variant="body-sm/medium" color="text-muted" className={styles.summary}>
            {intl.format(summary, { guildName: guilds[0]?.name ?? '' })}
          </Text>
        </div>
      </div>

      <div className={styles.trailing}>
        <GuildFaces guilds={guilds} />
        <ChevronLargeRightIcon size="xs" color={tokens.colors.TEXT_SUBTLE} />
      </div>
    </Clickable>
  );
};
