import type { Powerup, PowerupStatus } from '@discord/core';
import { intl, t } from '@discord/i18n';

/** What's said about a perk at the bottom of its card. Null when the server doesn't have it. */
export interface StatusLine {
  isEnding: boolean;
  text: string;
}

const formatDay = (date: string) => {
  return new Date(date).toLocaleDateString(intl.currentLocale, { month: '2-digit', day: '2-digit' });
};

export const getEndingLine = (endsAt: string): StatusLine => ({
  isEnding: true,
  text: intl.formatToPlainString(t.SKILL_TREES_SKILL_WARNING, { dateString: formatDay(endsAt) }),
});

export const getEnabledLine = (): StatusLine => ({ isEnding: false, text: intl.string(t.SKILL_TREES_SKILL_ACTIVE) });

export const getIncludedText = (level: Pick<Powerup, 'title'> | undefined) => {
  return intl.formatToPlainString(t.SKILL_TREES_SKILL_CANNOT_DEACTIVATE_PERK_DESCRIPTION, {
    perkName: level?.title ?? intl.string(t.PREMIUM_GUILD_TIER_3),
  });
};

/** `level` is the one that the perk comes with. */
export const getStatusLine = ({ type, endsAt }: PowerupStatus, level?: Powerup): StatusLine | null => {
  if (endsAt) {
    return getEndingLine(endsAt);
  }

  if (type === 'inactive') {
    return null;
  }

  return type === 'level' ? { isEnding: false, text: getIncludedText(level) } : getEnabledLine();
};
