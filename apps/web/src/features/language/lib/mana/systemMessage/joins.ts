import type { SystemMessageI18n } from 'discord-mana';
import { intl, t } from '@discord-react/intl';
import { JOIN_MESSAGES } from '@/shared/lib/joinMessages';

/** Somebody, or an app, joined the server. */
export const createJoinText = () =>
  ({
    USER_JOIN: JOIN_MESSAGES.map((message) => (values) => intl.format(message, values)),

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
