import type { APIUser } from 'discord-api-types/v10';
import { getDefaultConnectedAccountIconURL } from 'discord-mana';
import { getImageURL } from '@/shared/lib/cdn';

interface LinkedRoleRule {
  connection_type: string;
  application_id?: string | null;
}

/** What a server asks for to give out its linked roles. */
export interface LinkedRoleRequirements {
  role_id: string;
  rules: LinkedRoleRule[][];
  applications?: Record<string, { bot?: Pick<APIUser, 'id' | 'avatar'> }>;
}

/** Some logos are black for light themes and white for dark ones. */
type LogoVariant = 'light' | 'dark';

const getRuleIcon = (
  { connection_type, application_id }: LinkedRoleRule,
  role: LinkedRoleRequirements,
  variant: LogoVariant,
) => {
  if (!application_id) {
    return getDefaultConnectedAccountIconURL(connection_type, variant);
  }

  const bot = role.applications?.[application_id]?.bot;

  return bot?.avatar ? getImageURL(`avatars/${bot.id}`, bot.avatar, { size: 48 }) : null;
};

/** The logos of the accounts and apps that a role needs. */
export const getRequirementIcons = (role: LinkedRoleRequirements | undefined, variant: LogoVariant) => {
  const icons = role?.rules.flat().map((rule) => getRuleIcon(rule, role, variant)) ?? [];

  return [...new Set(icons.filter((icon) => icon !== null))];
};
