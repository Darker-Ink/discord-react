import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { MenuItem } from 'discord-mana';
import { stageModals } from '@/features/stages/modals';

/** For the channel's menu, when the user moderates the stage. Menus read their children, so it's no component. */
export const renderEndStageItem = ({ id }: Channel) => (
  <MenuItem
    key="end-stage"
    id="end-stage"
    label={intl.string(t.END_STAGE)}
    color="danger"
    action={() => void stageModals.endStage.open({ channelId: id })}
  />
);
