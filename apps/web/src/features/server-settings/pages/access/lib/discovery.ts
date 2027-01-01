import {
  GuildFeature,
  type DiscoveryCategory,
  type DiscoveryMetadata,
  type DiscoveryRequirements,
  type Guild,
} from '@discord/core';
import { intl } from '@discord/i18n';
import { createStore } from 'zustand/vanilla';
import { client } from '@/shared/lib/client';

interface DiscoveryState {
  /** By server. */
  requirements: Record<string, DiscoveryRequirements>;

  metadata: Record<string, DiscoveryMetadata>;
  categories: DiscoveryCategory[];
}

export const discoveryStore = createStore<DiscoveryState>(() => ({ requirements: {}, metadata: {}, categories: [] }));

const setMetadata = (metadata: DiscoveryMetadata) => {
  discoveryStore.setState((state) => ({ metadata: { ...state.metadata, [metadata.guild_id]: metadata } }));
};

/** The category "Other" always comes last. */
const OTHER = 13;

/** What can't be loaded stays missing. */
export const loadDiscovery = async (guildId: string) => {
  const { discovery } = client;

  await Promise.allSettled([
    discovery.getRequirements(guildId).then((requirements) => {
      discoveryStore.setState((state) => ({ requirements: { ...state.requirements, [guildId]: requirements } }));
    }),

    discovery.getMetadata(guildId).then((metadata) => setMetadata({ ...metadata, guild_id: guildId })),

    discovery.getCategories(intl.currentLocale).then((categories) => {
      const sorted = categories.filter(({ id }) => id !== 0).toSorted((a, b) => (a.name < b.name ? -1 : 1));
      const isOther = ({ id }: DiscoveryCategory) => id === OTHER;

      discoveryStore.setState({
        categories: [...sorted.filter((category) => !isOther(category)), ...sorted.filter(isOther)],
      });
    }),
  ]);
};

export const updateMetadata = async (
  guildId: string,
  changes: Parameters<typeof client.discovery.updateMetadata>[1],
) => {
  setMetadata({ ...(await client.discovery.updateMetadata(guildId, changes)), guild_id: guildId });
};

export const MAX_SUBCATEGORIES = 5;

/** These are saved right away, one by one. */
export const changeSubcategories = async (guildId: string, categoryIds: number[]) => {
  const metadata = discoveryStore.getState().metadata[guildId];

  if (!metadata || categoryIds.length > MAX_SUBCATEGORIES) {
    return;
  }

  const { category_ids: current } = metadata;

  await Promise.all([
    ...current.filter((id) => !categoryIds.includes(id)).map((id) => client.discovery.removeCategory(guildId, id)),

    ...categoryIds.filter((id) => !current.includes(id)).map((id) => client.discovery.addCategory(guildId, id)),
  ]);

  setMetadata({ ...metadata, category_ids: categoryIds });
};

export type DiscoveryStatus = 'notReady' | 'removed' | 'ready' | 'listed';

/** Verified servers don't have to meet the requirements. The others have some time when they don't anymore. */
export const getDiscoveryStatus = (
  { features }: Guild,
  requirements: DiscoveryRequirements | undefined,
): DiscoveryStatus | undefined => {
  if (!requirements) {
    return undefined;
  }

  const isListed = features.includes(GuildFeature.Discoverable);

  const {
    sufficient,
    sufficient_without_grace_period: isSufficientForNow,
    grace_period_end_date: graceEnd,
  } = requirements;

  const hasTimeLeft = isSufficientForNow && graceEnd !== undefined && new Date(graceEnd) > new Date();

  if (features.includes(GuildFeature.Verified) || sufficient || (isListed && hasTimeLeft)) {
    return isListed ? 'listed' : 'ready';
  }

  return isListed ? 'removed' : 'notReady';
};
