import { ChannelType, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { leaveStage } from '@/features/stages/lib/stageActions';
import { PanelButton } from '@/shared/components/PanelButton';
import { useHoverIcon } from '@/shared/hooks/useAnimatedIcon';
import { client } from '@/shared/lib/client';
import { DISCONNECT } from '@/shared/lib/iconAnimations';
import styles from './DisconnectButton.module.css';

export const DisconnectButton = ({ channel }: { channel: Channel }) => {
  const { icon, hoverProps } = useHoverIcon(DISCONNECT);
  const isStage = channel.type === ChannelType.GuildStageVoice;

  return (
    <PanelButton
      className={styles.button}
      label={intl.string(isStage ? t.AUDIENCE_DISCONNECT : t.DISCONNECT_SELF)}
      onClick={() => (isStage ? leaveStage(channel) : client.voice.leave())}
      {...hoverProps}
    >
      {icon}
    </PanelButton>
  );
};
