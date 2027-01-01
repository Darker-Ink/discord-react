import { MAX_FAVORITES } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { defineConfirm } from '@/features/modals';

interface FavoriteLimitProps {
  /** When the limit isn't about how many there are. */
  text?: string;
}

/** There's no space for one more favorite. */
export const favoriteLimit = defineConfirm(({ text }: FavoriteLimitProps) => ({
  title: intl.string(t.FAVORITES_LIMIT_REACHED_TITLE),
  subtitle: text ?? intl.formatToPlainString(t.FAVORITES_LIMIT_REACHED_BODY, { count: MAX_FAVORITES }),
  confirmText: intl.string(t.OKAY),
}));
