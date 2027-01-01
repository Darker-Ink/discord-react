import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Menu, MenuCheckboxItem } from 'discord-mana';
import { client } from '@/shared/lib/client';

interface BoostGoalMenuProps {
  guild: Guild;
  onClose: () => void;
}

/** Only for who can change the server. */
export const BoostGoalMenu = ({ guild, onClose }: BoostGoalMenuProps) => (
  <Menu
    navId="progress-bar-context"
    aria-label={intl.string(t.PROGRESS_BAR_ACTIONS_MENU_LABEL)}
    onClose={onClose}
    onSelect={onClose}
  >
    <MenuCheckboxItem
      id="progress-bar-enabled"
      label={intl.string(t.GUILD_ENABLE_PROGRESS_BAR)}
      checked={guild.premium_progress_bar_enabled}
      action={() => {
        void client.guilds.update(guild.id, { premium_progress_bar_enabled: !guild.premium_progress_bar_enabled });
      }}
    />
  </Menu>
);
