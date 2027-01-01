import { t, type PlainMessage } from '@discord/i18n';
import { tokens } from 'discord-mana';
import twitchLogo from '@/features/server-settings/pages/integrations/assets/twitch-white.svg';
import youtubeLogo from '@/features/server-settings/pages/integrations/assets/youtube-white.svg';
import { ARTICLES } from './articles';

const { PLATFORM_TWITCH, PLATFORM_YOUTUBE } = tokens.unsafe_rawColors;

export type ServiceType = 'twitch' | 'youtube';

export interface ServiceLook {
  logo: string;
  color: string;
}

interface Service extends ServiceLook {
  name: PlainMessage;
  article: string;
  getChannelURL: (account: { id: string; name: string }) => string;
}

export const SERVICES: Record<ServiceType, Service> = {
  twitch: {
    name: t.INTEGRATIONS_TWITCH,
    logo: twitchLogo,
    color: PLATFORM_TWITCH.css,
    article: ARTICLES.twitch,
    getChannelURL: ({ name }) => `https://www.twitch.tv/${encodeURIComponent(name)}`,
  },

  youtube: {
    name: t.INTEGRATIONS_YOUTUBE,
    logo: youtubeLogo,
    color: PLATFORM_YOUTUBE.css,
    article: ARTICLES.youtube,
    getChannelURL: ({ id }) => `https://www.youtube.com/channel/${encodeURIComponent(id)}`,
  },
};
