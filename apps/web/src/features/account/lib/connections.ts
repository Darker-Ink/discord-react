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
