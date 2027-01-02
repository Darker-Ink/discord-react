import type { LinkedRoleConfiguration, RoleRequirement } from '@discord/core';
import { getDefaultConnectedAccountIconURL } from 'discord-mana';
import { getAvatarURL } from '@/shared/lib/avatars';

/** Some logos are black for light themes and white for dark ones. */
type LogoVariant = 'light' | 'dark';

const getRuleIcon = (
  { connection_type, application_id }: RoleRequirement,
  role: LinkedRoleConfiguration,
  variant: LogoVariant,
) => {
  if (!application_id) {
    return getDefaultConnectedAccountIconURL(connection_type, variant);
  }

  const bot = role.applications?.[application_id]?.bot;

  return bot ? getAvatarURL(bot, null, { size: 48 }) : null;
};

/** The logos of the accounts and apps that a role needs. */
export const getRequirementIcons = (role: LinkedRoleConfiguration | undefined, variant: LogoVariant) => {
  const icons = role?.rules.flat().map((rule) => getRuleIcon(rule, role, variant)) ?? [];

  return [...new Set(icons.filter((icon) => icon !== null))];
};
