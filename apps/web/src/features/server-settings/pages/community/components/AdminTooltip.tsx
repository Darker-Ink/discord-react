import { intl, t } from '@discord/i18n';
import { Tooltip } from 'discord-mana';
import type { ReactNode } from 'react';

interface AdminTooltipProps {
  isAdmin: boolean;
  children: ReactNode;
}

/** Says why others can't press it. */
export const AdminTooltip = ({ isAdmin, children }: AdminTooltipProps) => (
  <Tooltip text={isAdmin ? null : intl.string(t.GUILD_SETTINGS_COMMUNITY_ADMINISTRATOR_ONLY)}>{children}</Tooltip>
);
