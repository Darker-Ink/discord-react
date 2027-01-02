import type { APIEmoji, APISticker } from 'discord-api-types/v10';
import { Routes } from '@core/constants';
import type { ActionContext } from './context';

export interface DiscoverableGuild {
  id: string;
  name: string;
  icon: string | null;
  description: string | null;
  banner: string | null;
  splash: string | null;
  discovery_splash: string | null;
  features: string[];
  vanity_url_code: string | null;
  preferred_locale: string;
  premium_subscription_count: number;
  approximate_member_count: number;
  approximate_presence_count: number;
  emojis?: APIEmoji[];
  stickers?: APISticker[];
  primary_category_id?: number;
  keywords?: string[] | null;
}

export interface DiscoveryCategory {
  id: number;
  name: string;
  is_primary: boolean;
}

/** How a server shows in discovery. */
export interface DiscoveryMetadata {
  guild_id: string;
  primary_category_id: number;
  category_ids: number[];
  keywords: string[] | null;
  emoji_discoverability_enabled: boolean;

  /** It has a page on Discord's website. */
  is_published: boolean;

  reasons_to_join: { reason: string; emoji_id: string | null; emoji_name: string | null }[];
  social_links: string[] | null;
  about: string | null;
}

/** How active a server was in the last weeks, on average. */
export interface ActivityScore {
  /** People who looked around, each week. */
  avg_nonnew_participators?: number | string | null;

  /** People who talked, each week. */
  avg_nonnew_communicators?: number | string | null;

  /** From 0 to 1: how many new members are still there after a week. */
  perc_ret_w1_intentful?: number | string | null;
}

/** What a server needs to be in discovery. Those that Discord didn't check are missing. */
export interface DiscoveryRequirements {
  /** All of them are met. */
  sufficient: boolean;

  sufficient_without_grace_period: boolean;
  grace_period_end_date?: string;
  safe_environment?: boolean;
  healthy?: boolean;
  health_score_pending?: boolean;
  retention_healthy?: boolean;
  engagement_healthy?: boolean;
  size?: boolean;
  minimum_size?: number | null;
  age?: boolean;
  minimum_age?: number | null;
  health_score?: ActivityScore | null;
  protected?: boolean;
  valid_rules_channel?: boolean;

  /** What isn't fit for everyone to see, by what it's about. The channels have the words that were found. */
  nsfw_properties?: {
    channels?: string[];
    channels_banned_keywords?: Record<string, string[]>;
    name?: string;
    description?: string;
    icon?: string;
    banner?: string;
    invite_splash?: string;
    discovery_splash?: string;
  };
}

export interface DiscoverySearch {
  query?: string;
  categoryId?: number;

  /** Like `en`. */
  language?: string;

  offset?: number;

  /** Also gets how many there are in each category. */
  withCounts?: boolean;
}

const FEATURED_COUNT = 30;
const PAGE_SIZE = 12;

/** The public servers, and being one of them. */
export const createDiscoveryActions = ({ rest }: ActionContext) => ({
  /** What the page starts with. With a category, the ones Discord recommends in it. */
  getFeatured: (categoryId?: number) => {
    return rest.get<{ guilds: DiscoverableGuild[]; total: number }>(Routes.discovery.guilds, {
      query: categoryId === undefined ? { offset: 0, limit: FEATURED_COUNT } : { categories: categoryId },
    });
  },

  /** Ones that are known already, like for emojis that are from them. */
  getMany: async (guildIds: string[]) => {
    const { guilds } = await rest.get<{ guilds: DiscoverableGuild[] }>(Routes.discovery.guilds, {
      query: { guild_ids: guildIds },
    });

    return guilds;
  },

  /** Gets a page of them. */
  search: ({ query = '', categoryId, language, offset = 0, withCounts = false }: DiscoverySearch) => {
    return rest.get<{
      guilds: DiscoverableGuild[];
      total_count: number;
      categories?: { id: number; count: number }[];
    }>(Routes.discovery.search, {
      query: {
        query,
        category_id: categoryId,
        offset,
        limit: PAGE_SIZE,
        language_code: language,
        with_counts: withCounts,
      },
    });
  },

  /** `locale` is for the names. */
  getCategories: (locale?: string) => {
    return rest.get<DiscoveryCategory[]>(Routes.discovery.categories, { query: { locale, primary_only: false } });
  },

  getMetadata: (guildId: string) => rest.get<DiscoveryMetadata>(Routes.discovery.metadata(guildId)),

  updateMetadata: (guildId: string, changes: Partial<Omit<DiscoveryMetadata, 'guild_id' | 'category_ids'>>) => {
    return rest.patch<DiscoveryMetadata>(Routes.discovery.metadata(guildId), { body: changes });
  },

  /** A server has one main category, which is in its metadata, and a few of these. */
  addCategory: (guildId: string, categoryId: number) => rest.put(Routes.discovery.category(guildId, categoryId)),

  removeCategory: (guildId: string, categoryId: number) => rest.delete(Routes.discovery.category(guildId, categoryId)),

  getRequirements: (guildId: string) => {
    return rest.get<DiscoveryRequirements>(Routes.discovery.requirements(guildId));
  },
});
