import { GuildFeature, type Guild } from '@discord/core';
import { createDraft } from '@/shared/lib/draft';

/** What's sent together, also when only some of it changed. */
const KEYS = [
  'rules_channel_id',
  'preferred_locale',
  'safety_alerts_channel_id',
  'public_updates_channel_id',
  'description',
  'features',
] as const;

export type CommunityValues = Pick<Guild, (typeof KEYS)[number]>;

export const communityDraft = createDraft<CommunityValues>();

const COMMUNITY_FEATURES: string[] = [GuildFeature.Community, GuildFeature.Discoverable, GuildFeature.PreviewEnabled];

/** Without everything that only communities have. Saved together with the rest. */
export const leaveCommunity = ({ features }: CommunityValues) => {
  communityDraft.change({
    features: features.filter((feature) => !COMMUNITY_FEATURES.includes(feature)),
    rules_channel_id: null,
    public_updates_channel_id: null,
  });
};

export const toCommunityChanges = (values: CommunityValues) => {
  return Object.fromEntries(KEYS.map((key) => [key, values[key]])) as unknown as CommunityValues;
};
