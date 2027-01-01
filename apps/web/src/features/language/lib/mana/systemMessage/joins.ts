import type { SystemMessageI18n } from 'discord-mana';
import { intl, t } from '@discord-react/intl';

/** Somebody, or an app, joined the server. */
export const createJoinText = () =>
  ({
    USER_JOIN: [
      (values) => intl.format(t.UNKNOWN_ded8b917d39e6e26, values),
      (values) => intl.format(t.UNKNOWN_d772f23b45676430, values),
      (values) => intl.format(t.UNKNOWN_b422b0101a847311, values),
      (values) => intl.format(t.UNKNOWN_418d85d91493e0e6, values),
      (values) => intl.format(t.UNKNOWN_f0da908642395eae, values),
      (values) => intl.format(t.UNKNOWN_b69d410ea5731f06, values),
      (values) => intl.format(t.UNKNOWN_3dfdd299d432d145, values),
      (values) => intl.format(t.UNKNOWN_7d4bbf4bd369c7a9, values),
      (values) => intl.format(t.UNKNOWN_fd260be64636bc17, values),
      (values) => intl.format(t.UNKNOWN_6bda55ac808e2c81, values),
      (values) => intl.format(t.UNKNOWN_381f6eb3bf2a88b9, values),
      (values) => intl.format(t.UNKNOWN_9ec1c17f0552fd6f, values),
      (values) => intl.format(t.UNKNOWN_4c8ccd5d649b172e, values),
    ],

    BOT_JOIN: (values) => intl.format(t.SYSTEM_MESSAGE_GUILD_APP_ADDED_HOOK, values),
    BOT_JOIN_BY_USER: (values) => intl.format(t.SYSTEM_MESSAGE_GUILD_APP_ADDED_BY_USER_HOOK, values),
    WAVE_TO_SAY_HI: intl.string(t.WELCOME_CTA_LABEL),

    GUILD_JOIN_REQUEST_ACCEPTED: (values) => intl.format(t.GUILD_JOIN_REQUEST_APPROVED_SYSTEM_MESSAGE, values),
    GUILD_JOIN_REQUEST_ACCEPTED_FALLBACK: intl.string(t.GUILD_JOIN_REQUEST_APPROVED_SYSTEM_MESSAGE_ANONYMOUS),
    GUILD_JOIN_REQUEST_REJECTED: (values) => intl.format(t.GUILD_JOIN_REQUEST_REJECTED_SYSTEM_MESSAGE, values),
    GUILD_JOIN_REQUEST_REJECTED_FALLBACK: intl.string(t.GUILD_JOIN_REQUEST_REJECTED_SYSTEM_MESSAGE_ANONYMOUS),
    GUILD_JOIN_REQUEST_WITHDRAWN: (values) => intl.format(t.GUILD_JOIN_REQUEST_WITHDRAWN_SYSTEM_MESSAGE, values),
    GUILD_JOIN_REQUEST_WITHDRAWN_FALLBACK: intl.string(t.GUILD_JOIN_REQUEST_WITHDRAWN_SYSTEM_MESSAGE_ANONYMOUS),
  }) satisfies Partial<SystemMessageI18n>;
