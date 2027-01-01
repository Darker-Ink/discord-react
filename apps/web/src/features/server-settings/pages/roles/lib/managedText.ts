import type { Role } from '@discord/core';
import { intl, t } from '@discord/i18n';

/** Why people can't get a role by hand. Undefined when they can. */
export const getManagedText = ({ managed, tags }: Role) => {
  if (!managed) {
    return undefined;
  }

  // Discord sends null for these two when they're true.
  if (tags?.premium_subscriber !== undefined) {
    return intl.string(t.MANAGED_ROLE_PREMIUM_SUBSCRIBER_EXPLANATION);
  }

  return intl.string(
    tags?.guild_connections === undefined ? t.MANAGED_ROLE_EXPLAINATION : t.MANAGED_ROLE_GUILD_CONNECTIONS_EXPLANATION,
  );
};
