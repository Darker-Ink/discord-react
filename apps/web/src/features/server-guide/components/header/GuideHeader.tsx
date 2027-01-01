import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, GuildBadge, GuildIcon, Heading } from 'discord-mana';
import { openInvite } from '@/features/invites';
import { useCanInvite } from '@/features/server-guide/hooks/useCanInvite';
import { getBadgeGuild } from '@/shared/lib/getBadgeGuild';
import { GuideBanner } from './GuideBanner';
import styles from './GuideHeader.module.css';

interface GuideHeaderProps {
  guild: Guild;

  /** The page has one narrow column, so the name goes over it. */
  isNarrow: boolean;
}

export const GuideHeader = ({ guild, isNarrow }: GuideHeaderProps) => {
  const canInvite = useCanInvite(guild);

  return (
    <div className={styles.header}>
      <GuideBanner guild={guild} />

      <div className={isNarrow ? styles.narrow : undefined}>
        <GuildIcon className={styles.icon} guild={guild} size="XLarge" active />

        <div className={styles.name}>
          <Heading variant="heading-xxl/semibold">{guild.name}</Heading>
          <GuildBadge size={24} guild={getBadgeGuild(guild)} tooltipPosition="bottom" tooltipColor="primary" />

          {canInvite && (
            <div className={styles.invite}>
              <Button variant="secondary" text={intl.string(t.INSTANT_INVITE)} onClick={() => openInvite(guild.id)} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
