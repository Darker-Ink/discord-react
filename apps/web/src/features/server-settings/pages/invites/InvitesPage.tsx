import { intl, t } from '@discord/i18n';
import { Button, ButtonGroup, Heading, Text } from 'discord-mana';
import { openInvite } from '@/features/invites';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { InviteTable } from './components/InviteTable';
import { useInvitePause } from './hooks/useInvitePause';
import { useLinkedChannels } from './hooks/useLinkedChannels';
import { useManagedInvites } from './hooks/useManagedInvites';
import styles from './InvitesPage.module.css';

export const InvitesPage = () => {
  const guild = useOpenGuild();
  const { invites } = useManagedInvites(guild.id);
  const linkedChannels = useLinkedChannels(guild.id);
  const hasInvites = invites.length > 0 || linkedChannels.length > 0;
  const { isPaused, canPause, openPause } = useInvitePause(guild);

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
          {intl.string(hasInvites ? t.INVITES_ACTIVE : t.INVITES_NO_ACTIVE)}
        </Heading>

        <ButtonGroup>
          <Button
            variant={isPaused ? 'primary' : 'critical-secondary'}
            text={intl.string(isPaused ? t.ENABLE_INVITES : t.DISABLE_INVITES)}
            disabled={!canPause}
            onClick={openPause}
          />

          <Button text={intl.string(t.INVITES_CREATE_LINK)} onClick={() => openInvite(guild.id)} />
        </ButtonGroup>
      </div>

      {hasInvites && <InviteTable guild={guild} invites={invites} linkedChannels={linkedChannels} />}
    </div>
  );
};
