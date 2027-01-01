import { getIncidents, type Guild, type GuildIncidents } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, Heading, ShieldIcon, Text } from 'discord-mana';
import { guildModals } from '@/features/guilds/modals';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { MODERATOR_PERMISSIONS } from '@/features/members/lib/membersPage';
import styles from './RaidNotice.module.css';

const DATE_FORMAT = { month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' } as const;

const formatTime = (time: number) => new Date(time).toLocaleString(intl.currentLocale, DATE_FORMAT);

const getPauseTexts = ({ name }: Guild, { dmsPausedUntil, invitesPausedUntil }: GuildIncidents) => {
  const values = { guildName: name, time: formatTime(dmsPausedUntil ?? invitesPausedUntil ?? 0) };

  if (dmsPausedUntil && invitesPausedUntil) {
    return {
      title: intl.string(t.MEMBER_SAFETY_DM_AND_INVITES_PAUSED_HEADER),
      note: intl.formatToPlainString(t.GUILD_ANTIRAID_PAUSE_DMS_AND_JOINS_NAGBAR_MESSAGE_NEW, values),
    };
  }

  return dmsPausedUntil
    ? {
        title: intl.string(t.MEMBER_SAFETY_DM_PAUSED_HEADER),
        note: intl.formatToPlainString(t.GUILD_ANTIRAID_PAUSE_DMS_NAGBAR_MESSAGE_NEW, values),
      }
    : {
        title: intl.string(t.MEMBER_SAFETY_INVITES_PAUSED_HEADER),
        note: intl.formatToPlainString(t.GUILD_ANTIRAID_PAUSE_JOINS_NAGBAR_MESSAGE_NEW, values),
      };
};

const getRaidTexts = ({ incidents_data: data }: Guild, { hasDmSpam }: GuildIncidents) => ({
  title: intl.string(hasDmSpam ? t.MEMBER_SAFETY_DM_RAID_ALERT_HEADER : t.MEMBER_SAFETY_JOIN_RAID_ALERT_HEADER),

  note: intl.format(t.GUILD_AUTOMOD_NOTIFICATION_RAID_ACTION_DESCRIPTION, {
    dateTime: formatTime(Date.parse(data?.raid_detected_at ?? data?.dm_spam_detected_at ?? '')),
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

  const openActions = () => {
    const { dms_disabled_until: dmsUntil = null, invites_disabled_until: invitesUntil = null } =
      guild.incidents_data ?? {};

    void guildModals.securityActions.open({
      guildId: guild.id,
      incidents: { dms_disabled_until: dmsUntil, invites_disabled_until: invitesUntil },
    });
  };

  return (
    <div className={styles.notice}>
      <ShieldIcon size="md" className={styles.icon} color={isPaused ? 'var(--brand-360)' : 'var(--red-345)'} />

      <div className={styles.text}>
        <Heading variant="heading-lg/semibold" color={isPaused ? 'text-brand' : 'text-feedback-critical'}>
          {title}
        </Heading>

        <Text variant="body-sm/medium" color="text-default">
          {note}
        </Text>
      </div>

      <Button
        size="sm"
        variant={isPaused ? 'primary' : 'critical-primary'}
        text={intl.string(isPaused ? t.GUILD_ANTIRAID_NAGBAR_EDIT_ACTION : t.GUILD_ANTIRAID_NAGBAR_ACTION)}
        onClick={openActions}
      />
    </div>
  );
};
