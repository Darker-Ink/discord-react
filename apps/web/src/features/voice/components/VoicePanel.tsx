import { getUserSetting, type Channel } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useChannel } from '@/shared/hooks/useEntities';
import { ConnectionInfo } from './ConnectionInfo';
import { DisconnectButton } from './DisconnectButton';
import { PanelActions } from './PanelActions';
import { PanelUsers } from './PanelUsers';
import { ViewedRoleNotice } from './ViewedRoleNotice';
import styles from './VoicePanel.module.css';

const ConnectedPanel = ({ channel }: { channel: Channel }) => {
  const showsUsers = useClientStore('userSettings', ({ settings }) => {
    return getUserSetting(settings, 'rtcPanelShowVoiceStates');
  });

  return (
    <div className={styles.wrapper}>
      <div className={styles.panel}>
        <div className={styles.connection}>
          <ConnectionInfo channel={channel} />
          <DisconnectButton channel={channel} />
        </div>

        {showsUsers && <PanelUsers channel={channel} />}
        <PanelActions channel={channel} />
      </div>

      <ViewedRoleNotice channel={channel} />
    </div>
  );
};

/** Over the user's own panel while they're in a voice channel or a call. */
export const VoicePanel = () => {
  const channelId = useClientStore('rtcConnections', ({ voice }) => voice?.channelId);
  const channel = useChannel(channelId);

  return channel && <ConnectedPanel channel={channel} />;
};
