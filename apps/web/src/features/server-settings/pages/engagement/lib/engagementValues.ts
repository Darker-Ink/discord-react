import type { Guild, GuildWidget } from '@discord/core';
import { createDraft } from '@/features/server-settings/lib/draft';

/** What's sent together, also when only some of it changed. */
const KEYS = [
  'system_channel_flags',
  'system_channel_id',
  'afk_channel_id',
  'afk_timeout',
  'default_message_notifications',
] as const;

export type EngagementValues = Pick<Guild, (typeof KEYS)[number] | 'features'>;

export const engagementDraft = createDraft<EngagementValues>();
export const widgetDraft = createDraft<GuildWidget>();

export const toEngagementChanges = (values: EngagementValues, saved: EngagementValues) => {
  const changes = Object.fromEntries(KEYS.map((key) => [key, values[key]])) as Omit<EngagementValues, 'features'>;
  const hasNewFeatures = values.features.toSorted().join() !== saved.features.toSorted().join();

  return hasNewFeatures ? { ...changes, features: values.features } : changes;
};
