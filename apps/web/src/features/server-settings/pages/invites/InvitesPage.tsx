import { getIncidents, GuildFeature, hasGuildFeature, Permissions } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, ButtonGroup, Heading, Text } from 'discord-mana';
import { guildModals } from '@/features/guilds';
import { openInvite } from '@/features/invites';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { useStreamerMode } from '@/shared/lib/streamerMode';
import columns from './components/InviteColumns.module.css';
import { ServerInviteRow } from './components/ServerInviteRow';
import { useGuildInvites } from './hooks/useGuildInvites';
import styles from './InvitesPage.module.css';

const COLUMNS = [
  { label: t.INSTANT_INVITE_INVITER, className: columns.inviter },
  { label: t.INSTANT_INVITE_INVITE_CODE, className: columns.code },
  { label: t.INSTANT_INVITE_USES, className: columns.uses },
  { label: t.INSTANT_INVITE_EXPIRES, className: columns.expires },
  { label: t.ROLES, className: columns.roles },
];

export const InvitesPage = () => {
  const guild = useOpenGuild();
  const invites = useGuildInvites(guild.id);
  const isHidden = useStreamerMode('hidesInvites');
  const canPause = useGuildPermissions(guild.id).can(Permissions.ManageGuild);

  const incidents = getIncidents(guild);
  const isPausedForGood = hasGuildFeature(guild, GuildFeature.InvitesDisabled);
  const isPaused = isPausedForGood || !!incidents?.invitesPausedUntil;

  const pause = () => {
    void guildModals.securityActions.open({
      guildId: guild.id,
      incidents: guild.incidents_data,
      areInvitesDisabled: isPausedForGood,
    });
  };

  return (
    <div>
      <Heading variant="heading-lg/semibold" color="text-strong">
        {intl.string(t.INVITES)}
      </Heading>

      <Text variant="body-md/medium" color="text-default" className={styles.description}>
        {intl.string(t.INVITES_SETTINGS_SUBHEAD)}
      </Text>

      <div className={styles.actions}>
        <Heading variant="body-xs/semibold" color="text-muted" className={styles.count}>
          {intl.string(invites.length > 0 ? t.INVITES_ACTIVE : t.INVITES_NO_ACTIVE)}
        </Heading>

        <ButtonGroup>
          <Button
            variant={isPaused ? 'primary' : 'critical-secondary'}
            text={intl.string(isPaused ? t.ENABLE_INVITES : t.DISABLE_INVITES)}
            disabled={!canPause}
            onClick={pause}
          />

          <Button text={intl.string(t.INVITES_CREATE_LINK)} onClick={() => openInvite(guild.id)} />
        </ButtonGroup>
      </div>

      {invites.length > 0 && (
        <div role="table" aria-label={intl.string(t.INVITES)}>
          <div role="row" className={styles.header}>
            {COLUMNS.map(({ label, className }) => (
              <div key={label.toString()} role="columnheader" className={className}>
                <Text variant="body-md/medium">{intl.string(label)}</Text>
              </div>
            ))}
          </div>

          {invites.map((invite) => (
            <ServerInviteRow key={invite.code} guild={guild} invite={invite} isPaused={isPaused} isHidden={isHidden} />
          ))}
        </div>
      )}
    </div>
  );
};
