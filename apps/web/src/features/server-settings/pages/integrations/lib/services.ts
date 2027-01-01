import { t, type PlainMessage } from '@discord/i18n';
import twitchLogo from '@/features/server-settings/pages/integrations/assets/twitch-white.svg';
import youtubeLogo from '@/features/server-settings/pages/integrations/assets/youtube-white.svg';
import { ARTICLES } from './articles';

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
    color: 'hsl(264.13 calc(var(--saturation-factor, 1) * 100%) 63.922%)',
    article: ARTICLES.twitch,
    getChannelURL: ({ name }) => `https://www.twitch.tv/${encodeURIComponent(name)}`,
  },

  youtube: {
    name: t.INTEGRATIONS_YOUTUBE,
    logo: youtubeLogo,
    color: 'hsl(0.351 calc(var(--saturation-factor, 1) * 72.766%) 46.078%)',
    article: ARTICLES.youtube,
    getChannelURL: ({ id }) => `https://www.youtube.com/channel/${encodeURIComponent(id)}`,
  },
};
