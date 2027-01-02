import { intl, t } from '@discord/i18n';
import { showToast } from 'discord-mana';
import { DISCOVERY_APPS_PATH } from '@/shared/lib/routes';

/** One that works outside of this client too. */
export const copyAppLink = async (applicationId: string) => {
  await navigator.clipboard.writeText(`https://discord.com${DISCOVERY_APPS_PATH}/${applicationId}`);
  showToast({ text: intl.string(t.COPIED_LINK), variant: 'success' });
};
