import { Permissions, type Channel, type LinkedLobby } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import { useEffect } from 'react';
import { channelModals } from '@/features/channels';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useUser } from '@/shared/hooks/useEntities';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { getAppIconURL } from '@/shared/lib/cdn';
import { client } from '@/shared/lib/client';
import { InviteTableRow } from './InviteTableRow';
import rowStyles from './InviteTableRow.module.css';
import styles from './LinkedChannelRow.module.css';

const ICON_SIZE = 16;
const NEEDED_TO_UNLINK = Permissions.ManageChannels | Permissions.ViewChannel | Permissions.SendMessages;

interface LinkedChannelRowProps {
  channel: Channel;
  link: LinkedLobby;
  isPaused: boolean;
  hidesChannel: boolean;
}

/** A channel that people also get into from a game's chat. */
export const LinkedChannelRow = ({ channel, link, isPaused, hidesChannel }: LinkedChannelRowProps) => {
  const { application_id: appId, linked_by: linkedBy, linked_at: linkedAt, lobby_name: chatName } = link;
  const user = useUser(linkedBy);
  const app = useClientStore('widgetConfigs', ({ applications }) => applications[appId]);
  const canUnlink = usePermissions(channel.id).can(NEEDED_TO_UNLINK);

  useEffect(() => void client.applications.ensure([appId]), [appId]);

  const askToUnlink = () => {
    if (!app || !canUnlink) {
      void channelModals.cannotUnlink.open();

      return;
    }

    void channelModals.unlinkChannel.open({
      channel,
      application: { name: app.name, iconUrl: app.icon ? getAppIconURL(app, 128) : undefined },
      chatName: chatName ?? undefined,
      linkedAt: linkedAt ? new Date(linkedAt) : undefined,
      linkedBy: user?.username,
      onContinue: () => void channelModals.removeChannelLink.open({ channel, application: app }),
    });
  };

  return (
    <InviteTableRow
      user={user}
      channel={hidesChannel ? null : channel}
      isPaused={isPaused}
      uses={intl.string(t.NOT_AVAILABLE)}
      expires={intl.string(t.MAX_AGE_NEVER)}
      source={
        <div className={styles.game}>
          {app && (
            <img className={styles.icon} src={getAppIconURL(app, 32)} alt="" width={ICON_SIZE} height={ICON_SIZE} />
          )}

          <Text variant="body-sm/normal" className={rowStyles.cut}>
            {app?.name}
          </Text>
        </div>
      }
      onRemove={askToUnlink}
    />
  );
};
