import { intl, t } from '@discord/i18n';
import { defineConfirm } from '@/features/modals';

const PREMIUM_URL = 'https://www.spotify.com/premium/';

/** Spotify only lets Premium follow what someone else plays. */
export const premiumModal = defineConfirm(() => ({
  title: intl.formatToPlainString(t.SPOTIFY_PREMIUM_UPGRADE_HEADER, {}),
  subtitle: intl.string(t.SPOTIFY_PREMIUM_UPGRADE_BODY),
  confirmText: intl.string(t.SPOTIFY_PREMIUM_UPGRADE_BUTTON),
  onConfirm: () => void window.open(PREMIUM_URL, '_blank', 'noopener,noreferrer'),
}));
