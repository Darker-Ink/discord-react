import { DIRECT_MESSAGES, isChannelMuted, ME, type Channel, type User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button } from 'discord-mana';
import { useEffect } from 'react';
import { accountModals } from '@/features/account';
import { channelModals } from '@/features/channels';
import { ReportSpamButton } from '@/features/message-requests/components/ReportSpamButton';
import { deauthorize, loadAuthorizations, useAuthorizations } from '@/features/settings';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useGuildSettings } from '@/shared/hooks/useEntities';
import styles from './RecipientActions.module.css';

/** What the user can do with an app, at the start of its DM. */
export const AppActions = ({ channel, user }: { channel: Channel; user: User }) => {
  const appId = useClientStore('profiles', ({ profiles }) => profiles[user.id]?.[ME]?.profile?.application?.id);
  const isMuted = isChannelMuted(channel, useGuildSettings(DIRECT_MESSAGES));
  const { authorizations, isLoaded } = useAuthorizations();
  const authorization = authorizations.find(({ application }) => application.id === appId);

  useEffect(() => {
    if (!isLoaded) {
      void loadAuthorizations();
    }
    // Only when the DM is opened.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={styles.actions}>
      {authorization && (
        <>
          <Button
            size="sm"
            variant={isMuted ? 'secondary' : 'critical-primary'}
            text={intl.string(isMuted ? t.UNMUTE : t.MUTE)}
            onClick={() => void channelModals.muteChannel.open({ channelId: channel.id, isMuted })}
          />

          <Button
            size="sm"
            variant="secondary"
            text={intl.string(t.DEAUTHORIZE)}
            onClick={() => {
              const { id, application } = authorization;

              void accountModals.removeApp.open({ application, onConfirm: () => deauthorize(id) });
            }}
          />
        </>
      )}

      <ReportSpamButton channel={channel} user={user} />
    </div>
  );
};
