import { intl, t } from '@discord-react/intl';
import type { RolesI18n } from 'discord-mana';

export const createRolesText = (): RolesI18n => ({
  ROLE_ICON_ALT: (name) => intl.formatToPlainString(t.ROLE_ICON_ALT_TEXT, { name }),
  REMOVE_ROLE: intl.string(t.SETTINGS_PERMISSIONS_REMOVE_ROLE),
  REMOVE_ROLE_NAMED: (roleName) => intl.formatToPlainString(t.GUILD_SETTINGS_MEMBERS_REMOVE_ROLE, { roleName }),
  ROLE_ROW_LABEL: (name, count) => intl.formatToPlainString(t.ROLE_ROW_DESCRIPTION, { name, count }),
  VIEW_MEMBERS: intl.string(t.ROLE_OVERVIEW_VIEW_MEMBERS),
  VIEW: intl.string(t.VIEW),
  EDIT: intl.string(t.EDIT),
  MORE: intl.string(t.MORE),
  SUBSCRIPTION_ROLE: intl.string(t.GUILD_ROLE_SUBSCRIPTION_PREMIUM_ROLE_ICON_LABEL),
  LOCKED_HIGHEST_ROLE: intl.string(t.HELP_ROLE_LOCKED_MINE),
  LOCKED_HIGHER_ROLE: intl.string(t.HELP_ROLE_LOCKED),
  DEFAULT_PERMISSIONS: intl.string(t.ROLE_EVERYONE_LABEL),
  APPLIES_TO_ALL_MEMBERS: intl.string(t.ROLE_EVERYONE_DESCRIPTION),
});
