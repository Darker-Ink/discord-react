import { Permissions } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, CircleErrorIcon, Divider, Heading, Spinner, Text } from 'discord-mana';
import { openInvite } from '@/features/invites';
import { useOpenChannel } from '@/features/channel-settings/hooks/useOpenChannel';
import { InviteTable } from '@/features/server-settings/pages/invites/components/InviteTable';
import { useInvitePause } from '@/features/server-settings/pages/invites/hooks/useInvitePause';
import { useManagedInvites } from '@/features/server-settings/pages/invites/hooks/useManagedInvites';
import { usePermissions } from '@/shared/hooks/usePermissions';
import styles from './ChannelInvitesPage.module.css';

/** The invites that lead to this channel. */
export const ChannelInvitesPage = () => {
  const { channel, guild } = useOpenChannel();
  const { invites, isLoading } = useManagedInvites(guild.id, channel.id);
  const linkedChannels = channel.linked_lobby ? [channel] : [];
  const { isPaused, canPause, openPause } = useInvitePause(guild);
  const canCreate = usePermissions(channel.id).can(Permissions.CreateInstantInvite);

  return (
    <>
      <Heading variant="heading-lg/semibold" color="text-strong" className={styles.title}>
        {intl.string(t.INVITES)}
      </Heading>

      <Text variant="body-sm/normal" color="text-subtle" className={styles.tip}>
        {canCreate
          ? intl.format(t.SETTINGS_INVITE_TIP, { onCreateInvite: () => openInvite(guild.id, channel.id) })
          : intl.string(t.SETTINGS_INVITE_TIP_WITHOUT_CREATE)}
      </Text>

      <div className={styles.pause}>
        <Button
          size="sm"
          variant={isPaused ? 'primary' : 'critical-primary'}
          text={intl.string(isPaused ? t.ENABLE_INVITES : t.DISABLE_INVITES)}
          disabled={!canPause}
          onClick={openPause}
        />

        {isPaused && (
          <div className={styles.paused}>
            <CircleErrorIcon size="custom" width={20} height={20} color="currentColor" className={styles.warning} />
            <Text variant="body-sm/normal">{intl.string(t.INVITES_DISABLED_TIP)}</Text>
          </div>
        )}
      </div>

      <Divider className={styles.divider} />

      {(isLoading || invites.length > 0 || linkedChannels.length > 0) && (
        <InviteTable guild={guild} invites={invites} linkedChannels={isLoading ? [] : linkedChannels} hidesChannels />
      )}

      {isLoading && <Spinner type="spinningCircle" className={styles.spinner} />}
    </>
  );
};
