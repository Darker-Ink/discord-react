import { ChannelType, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { leaveEventChannel } from '@/features/events/lib/leaveEventChannel';
import { leaveStage } from '@/features/stages/lib/stageActions';
import { PanelButton } from '@/shared/components/PanelButton';
import { useHoverIcon } from '@/shared/hooks/useAnimatedIcon';
import { DISCONNECT } from '@/shared/lib/iconAnimations';
import styles from './DisconnectButton.module.css';

export const DisconnectButton = ({ channel }: { channel: Channel }) => {
  const { icon, hoverProps } = useHoverIcon(DISCONNECT);
  const isStage = channel.type === ChannelType.GuildStageVoice;

  return (
    <PanelButton
      className={styles.button}
      label={intl.string(isStage ? t.AUDIENCE_DISCONNECT : t.DISCONNECT_SELF)}
      onClick={() => (isStage ? leaveStage(channel) : leaveEventChannel(channel))}
      {...hoverProps}
    >
      {icon}
    </PanelButton>
  );
};
