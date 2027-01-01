import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { showToast } from 'discord-mana';
import { saveGuild } from '@/features/server-settings/lib/saveGuild';

/** What the server has with or without one of them. */
export const changeFeature = ({ features }: Guild, feature: string, isOn: boolean) => {
  const others = (features as string[]).filter((other) => other !== feature);

  return (isOn ? [...others, feature] : others) as Guild['features'];
};

export const hasFeature = ({ features }: Guild, feature: string) => (features as string[]).includes(feature);

/** Says when it didn't work. */
export const saveOrTell = async (...args: Parameters<typeof saveGuild>) => {
  try {
    await saveGuild(...args);

    return true;
  } catch {
    showToast({ text: intl.string(t.GUILD_ANTIRAID_SAFETY_SETUP_ERROR), variant: 'critical' });

    return false;
  }
};

/** Discord doesn't say when it didn't work. */
export const saveQuietly = (...args: Parameters<typeof saveGuild>) => void saveGuild(...args).catch(() => {});
