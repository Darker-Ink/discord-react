import type { SystemMessageI18n } from 'discord-mana';
import { intl, t } from '@discord-react/intl';

/** Somebody, or an app, joined the server. */
export const createJoinText = () =>
  ({
    USER_JOIN: [
      (values) => intl.format(t.SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_001_HOOK, values),
      (values) => intl.format(t.SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_002_HOOK, values),
      (values) => intl.format(t.SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_003_HOOK, values),
      (values) => intl.format(t.SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_004_HOOK, values),
      (values) => intl.format(t.SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_005_HOOK, values),
      (values) => intl.format(t.SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_006_HOOK, values),
      (values) => intl.format(t.SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_007_HOOK, values),
      (values) => intl.format(t.SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_008_HOOK, values),
      (values) => intl.format(t.SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_009_HOOK, values),
      (values) => intl.format(t.SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_010_HOOK, values),
      (values) => intl.format(t.SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_011_HOOK, values),
      (values) => intl.format(t.SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_012_HOOK, values),
      (values) => intl.format(t.SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_013_HOOK, values),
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
