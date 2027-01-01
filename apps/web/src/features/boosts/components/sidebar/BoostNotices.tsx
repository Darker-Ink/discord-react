import { ClientGuildFeature, hasGuildFeature } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { CircleErrorIcon, Text } from 'discord-mana';
import { useEndingPerks } from '@/features/boosts/hooks/useEndingPerks';
import { useGuild } from '@/shared/hooks/useEntities';
import styles from './BoostNotices.module.css';

/** What those who use the server's boosts should know: what it's about to lose, and what it has for free. */
export const BoostNotices = ({ guildId }: { guildId: string }) => {
  const guild = useGuild(guildId);
  const ending = useEndingPerks(guildId);
  const hasFreeLevels = guild !== undefined && hasGuildFeature(guild, ClientGuildFeature.Tier3Override);

  if (!ending && !hasFreeLevels) {
    return null;
  }

  return (
    <div className={styles.notices}>
      <Text tag="div" variant="heading-sm/semibold" color="text-strong">
        {intl.string(t.SKILL_TREES_SIDEBAR_NOTICE)}
      </Text>

      {hasFreeLevels && (
        <div className={styles.free}>
          <Text variant="body-sm/normal">{intl.string(t.SKILL_TREES_PARTNER_SERVER_NOTICE_DESCRIPTION_V2)}</Text>
        </div>
      )}

      {ending && (
        <div className={styles.ending}>
          <CircleErrorIcon className={styles.icon} color="var(--text-feedback-warning)" />

          <Text variant="body-md/semibold" color="text-feedback-warning">
            {intl.string(t.SKILL_TREES_WARNING_TITLE)}
          </Text>

          <Text variant="body-sm/normal">
            {ending.description}

            {ending.linkWarning && (
              <Text className={styles.link} variant="body-sm/normal" color="text-feedback-warning">
                {ending.linkWarning}
              </Text>
            )}
          </Text>
        </div>
      )}
    </div>
  );
};
