import { request } from '@/shared/lib/request';

/** Platforms without a login page of their own, where you type your handle first. */
export type HandlePlatform = 'mastodon' | 'bluesky';

interface PlatformInfo {
  name: string;
  placeholder: string;
  pattern: RegExp;
}

export const handlePlatforms: Record<HandlePlatform, PlatformInfo> = {
  mastodon: {
    name: 'Mastodon',
    placeholder: '@example@mastodon.social',
    pattern: /^@?\w+([.-]+\w+)*@[^@]+\.[^.@]{2,}$/i,
  },

  bluesky: { name: 'Bluesky', placeholder: 'example.bsky.social', pattern: /^.+\.[^.@]{2,}$/ },
};

/** Gives the page where the person allows the connection. */
export const authorizeConnection = async (platform: string, handle?: string) => {
  const { url } = await request<{ url: string }>('GET', `/connections/${platform}/authorize`, { query: { handle } });

  return url;
};

/** Fails with the proof to put on the domain when it isn't there yet. */
export const connectDomain = (domain: string) => {
  return request('POST', `/users/@me/connections/domain/${encodeURIComponent(domain)}`, { body: {} });
};
