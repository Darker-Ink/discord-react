import { getIncidents, type Guild, type GuildIncidents } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, Heading, ShieldIcon, Text } from 'discord-mana';
import { openSecurityActions } from '@/features/guilds';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { MODERATOR_PERMISSIONS } from '@/features/members/lib/membersPage';
import { openResolveRaid } from '@/features/members/lib/openResolveRaid';
import { formatIncidentTime, getPauseTexts } from '@/features/members/lib/raidTexts';
import styles from './RaidNotice.module.css';

const getRaidTexts = ({ incidents_data: data }: Guild, { hasDmSpam }: GuildIncidents) => ({
  title: intl.string(hasDmSpam ? t.MEMBER_SAFETY_DM_RAID_ALERT_HEADER : t.MEMBER_SAFETY_JOIN_RAID_ALERT_HEADER),

  note: intl.format(t.GUILD_AUTOMOD_NOTIFICATION_RAID_ACTION_DESCRIPTION, {
    dateTime: formatIncidentTime(Date.parse(data?.raid_detected_at ?? data?.dm_spam_detected_at ?? '')),
  }),
});

/** Says when a raid seems to go on, or what was paused because of one. */
export const RaidNotice = ({ guild }: { guild: Guild }) => {
  const canAct = useGuildPermissions(guild.id).canAny(...MODERATOR_PERMISSIONS);
  const incidents = getIncidents(guild);

  if (!incidents) {
    return null;
  }

  const isPaused = Boolean(incidents.dmsPausedUntil ?? incidents.invitesPausedUntil);

  if (!isPaused && !canAct) {
    return null;
  }

  const { title, note } = isPaused ? getPauseTexts(guild, incidents) : getRaidTexts(guild, incidents);

  const isRaid = incidents.hasRaid || incidents.hasDmSpam;

  return (
    <div className={styles.notice}>
      <ShieldIcon size="md" className={styles.icon} color={isPaused ? 'var(--brand-360)' : 'var(--red-new-30)'} />

      <div className={styles.text}>
        <Heading variant="heading-lg/semibold" color={isPaused ? 'text-brand' : 'text-feedback-critical'}>
          {title}
        </Heading>

        <Text variant="body-sm/medium" color="text-default">
          {note}
        </Text>
      </div>

      {isRaid && canAct && (
        <Button
          size="sm"
          variant="secondary"
          text={intl.string(t.MEMBER_SAFETY_RESOLVE_RAID_ALERT_BUTTON)}
          onClick={() => openResolveRaid(guild.id)}
        />
      )}

      <Button
        size="sm"
        variant={isPaused ? 'primary' : 'critical-primary'}
        text={intl.string(isPaused ? t.GUILD_ANTIRAID_NAGBAR_EDIT_ACTION : t.GUILD_ANTIRAID_NAGBAR_ACTION)}
        onClick={() => openSecurityActions(guild)}
      />
    </div>
  );
};
