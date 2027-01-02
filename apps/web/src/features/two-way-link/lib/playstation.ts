import { ErrorCode, HelpArticle } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { GameControllerIcon, VoiceNormalIcon } from 'discord-mana';
import { helpArticle } from '@/shared/lib/helpArticle';
import linkedPicture from '@/features/two-way-link/assets/console-linked.webp';
import introPicture from '@/features/two-way-link/assets/playstation.webp';
import signInPicture from '@/features/two-way-link/assets/playstation-sign-in.webp';
import waitingPicture from '@/features/two-way-link/assets/playstation-waiting.webp';
import type { PlatformLink } from './types';

export const playstationLink: PlatformLink = {
  request: {
    clientId: '1008890872156405890',
    responseType: 'code',
    redirectUri: 'https://discord.com/connections/playstation/link',
    scopes: ['voice', 'dm_channels.read', 'guilds', 'guilds.members.read', 'identify', 'connections'],
  },

  getIntro: () => ({
    picture: { src: introPicture, width: 230, height: 160 },
    title: intl.string(t.CONNECTIONS_PLAYSTATION_NETWORK_LINK_TITLE),
    reconnectTitle: intl.string(t.RECONNECT_PS_LANDING_TITLE),

    body: intl.format(t.CONNECTIONS_PLAYSTATION_LINK_DESCRIPTION, {
      helpdeskArticleUrl: helpArticle(HelpArticle.PlayStationConnection),
    }),

    benefits: [
      {
        icon: VoiceNormalIcon,
        label: intl.string(t.CONNECTIONS_PLAYSTATION_UPSELL_JOIN_VOICE_CALLS),
        hint: intl.string(t.CONNECTIONS_PLAYSTATION_UPSELL_ONLY_ON_PS5),
      },
      { icon: GameControllerIcon, label: intl.string(t.CONNECTIONS_PLAYSTATION_UPSELL_GAME_PLAYING) },
    ],
  }),

  getSignIn: () => ({
    picture: { src: signInPicture, width: 231, height: 160 },
    title: intl.string(t.CONNECTIONS_PLAYSTATION_NETWORK_SIGN_IN_TITLE),
    body: intl.string(t.CONNECTIONS_PLAYSTATION_NETWORK_SIGN_IN_DESCRIPTION),
  }),

  getWaiting: () => ({
    picture: { src: waitingPicture, width: 231, height: 172 },
    title: intl.string(t.CONSOLE_PRECONNECT_TITLE_WAITING),
    body: intl.string(t.PS_PRECONNECT_BODY_WAITING),
  }),

  getFailed: (code) => ({
    title: intl.string(t.CONNECT_CONSOLE_ERROR_TITLE),

    body: intl.string(
      code === ErrorCode.UnderMinimumAge
        ? t.CONNECTED_ACCOUNT_VERIFY_FAILURE_PSN_CHILD_ACCOUNT_DETAILS
        : t.CONNECT_PS_ERROR_BODY,
    ),
  }),

  getLinked: () => ({
    picture: { src: linkedPicture, width: 124, height: 160 },
    title: intl.string(t.PS_LINK_SUCCESS_TITLE),
    body: intl.string(t.PS_LINK_SUCCESS_BODY),
  }),
};
