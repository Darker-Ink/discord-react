import { AuthenticatorType, GuildFeature, hasFlag, Permissions, UserFlags } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { useAccount } from './useAccount';

export const useHasMfa = () => useAccount((user) => user?.mfa_enabled === true);

/** Two-factor authentication can only be set up with a verified email or phone number. */
export const useCanSetUpMfa = () => useAccount((user) => user?.verified !== false);

export const useHasTotp = () => {
  return useClientStore('account', ({ authenticatorTypes }) => authenticatorTypes.includes(AuthenticatorType.App));
};

export const useHasSms = () => useAccount((user) => hasFlag(user?.flags, UserFlags.MFASMS));

/** Why the authenticator app has to stay. */
export const useTotpLock = () => {
  const isStaff = useAccount((user) => hasFlag(user?.flags, UserFlags.Staff));

  const sellsRoles = useClientStore('guilds', ({ guilds }) => {
    return Object.values(guilds).some(
      ({ id, features }) =>
        features.includes(GuildFeature.RoleSubscriptionsAvailableForPurchase) &&
        client.permissions.canInGuild(id, Permissions.Administrator),
    );
  });

  if (isStaff) {
    return intl.string(t.USER_SETTINGS_MFA_AUTH_APP_DISABLE_SUBTITLE_STAFF);
  }

  return sellsRoles ? intl.string(t.USER_SETTINGS_MFA_AUTH_APP_DISABLE_SUBTITLE_PREMIUM_GUILD_SUB) : undefined;
};

/** Why the account can't use text messages for it. */
export const useSmsLock = () => {
  const flags = useAccount((user) => user?.flags);
  const hasEmail = useAccount((user) => Boolean(user?.email));

  if (hasFlag(flags, UserFlags.Staff)) {
    return intl.string(t.USER_SETTINGS_MFA_SMS_AUTH_SUBTITLE_DISABLED_STAFF);
  }

  if (hasFlag(flags, UserFlags.Partner)) {
    return intl.string(t.USER_SETTINGS_MFA_SMS_AUTH_SUBTITLE_DISABLED_PARTNER);
  }

  return hasEmail ? undefined : intl.string(t.USER_SETTINGS_MFA_SMS_AUTH_SUBTITLE_DISABLED_NO_EMAIL);
};
