import { GuildFeature } from '@discord/core';
import { openSection } from '@/features/server-settings/pages/integrations/lib/integrationsView';
import { openSafetySection, type SafetySection } from '@/features/server-settings/pages/safety/lib/safetyView';
import { client } from '@/shared/lib/client';
import type { ServerPageKey } from './pageList';
import { serverSettingsStore } from './serverSettingsStore';

/** AutoMod is a part of the safety page in communities. */
const isInSafety = (guildId: string, page: ServerPageKey) => {
  const { guilds } = client.stores.guilds.getState();

  return page === 'automod' && Boolean(guilds[guildId]?.features.includes(GuildFeature.Community));
};

/** Sets what the settings show, from the start of that page. `section` is for the safety page. */
export const showPage = (guildId: string, page: ServerPageKey, section: SafetySection = 'overview') => {
  const isSafety = isInSafety(guildId, page);

  serverSettingsStore.setState({ guildId, page: isSafety ? 'safety' : page, roleId: undefined });
  openSection('overview');
  openSafetySection(isSafety ? 'automod' : section);
};
