import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { CircleXIcon, Menu, MenuItem } from 'discord-mana';
import { LargeButton } from '@/features/call';
import type { Stage } from '@/features/stages/hooks/useStage';
import { leaveStage } from '@/features/stages/lib/stageActions';
import { stageModals } from '@/features/stages/modals';
import { useHoverIcon } from '@/shared/hooks/useAnimatedIcon';
import { DISCONNECT } from '@/shared/lib/iconAnimations';

interface LeaveStageButtonProps {
  channel: Channel;
  stage: Stage;
}

/** Leaves the stage. Moderators can end it for everyone from its menu. */
export const LeaveStageButton = ({ channel, stage }: LeaveStageButtonProps) => {
  const { icon, hoverProps } = useHoverIcon(DISCONNECT);
  const canEnd = stage.isModerator && stage.isLive;

  const renderMenu = (props: { onClose: () => void }) => (
    <Menu {...props} navId="exit-options" aria-label={intl.string(t.SET_STATUS)} onSelect={undefined}>
      <MenuItem
        id="end-stage"
        label={intl.string(t.END_GUILD_EVENT_FOR_EVERYONE)}
        color="danger"
        leadingAccessory={{ type: 'icon', icon: CircleXIcon }}
        action={() => void stageModals.endStageForEveryone.open({ channelId: channel.id })}
      />
    </Menu>
  );

  return (
    <LargeButton
      label={intl.string(canEnd ? t.EXIT_EVENT_STAGE_OPTIONS_LABEL : t.AUDIENCE_DISCONNECT)}
      icon={icon}
      color="red"
      onClick={() => leaveStage(channel)}
      menu={canEnd ? { spacing: 16, render: renderMenu } : undefined}
      {...hoverProps}
    />
  );
};
