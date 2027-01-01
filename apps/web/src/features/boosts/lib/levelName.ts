import { intl, t } from '@discord/i18n';

const NAMES = [t.PREMIUM_GUILD_TIER_0, t.PREMIUM_GUILD_TIER_1, t.PREMIUM_GUILD_TIER_2, t.PREMIUM_GUILD_TIER_3];

/** `level` is the server's `premium_tier`. */
export const getLevelName = (level: number) => intl.string(NAMES[level] ?? NAMES[0]);
