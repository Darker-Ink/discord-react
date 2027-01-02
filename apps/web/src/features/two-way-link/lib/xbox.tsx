import { HelpArticle } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { GameControllerIcon, GroupIcon, ScreenStreamIcon, VoiceNormalIcon } from 'discord-mana';
import { XboxAppHint } from '@/features/two-way-link/components/XboxAppHint';
import { helpArticle } from '@/shared/lib/helpArticle';
import linkedPicture from '@/features/two-way-link/assets/console-linked.webp';
import introPicture from '@/features/two-way-link/assets/xbox.webp';
import signInPicture from '@/features/two-way-link/assets/xbox-sign-in.webp';
import waitingPicture from '@/features/two-way-link/assets/xbox-waiting.webp';
import type { PlatformLink } from './types';

export const xboxLink: PlatformLink = {
  request: {
    clientId: '622174530214821906',
    responseType: 'code',

    scopes: [
      'voice',
      'dm_channels.read',
      'guilds',
      'guilds.members.read',
      'identify',
      'connections',
      'activities.read',
    ],
  },

  getIntro: () => ({
    picture: { src: introPicture, width: 230, height: 160 },
    title: intl.string(t.CONNECTIONS_XBOX_UPSELL_TITLE),
    reconnectTitle: intl.string(t.RECONNECT_XBOX_LANDING_TITLE),

    body: intl.format(t.CONNECTIONS_XBOX_UPSELL_DESCRIPTION, {
      helpdeskArticleUrl: helpArticle(HelpArticle.XboxConnection),
    }),

    benefits: [
      { icon: VoiceNormalIcon, label: intl.string(t.CONNECTIONS_XBOX_UPSELL_JOIN_VOICE_CALLS) },
      { icon: ScreenStreamIcon, label: intl.string(t.CONNECTIONS_XBOX_UPSELL_STREAM) },
      { icon: GroupIcon, label: intl.string(t.CONNECTIONS_XBOX_UPSELL_SEE_FRIEND_ACTIVITY) },
      { icon: GameControllerIcon, label: intl.string(t.CONNECTIONS_XBOX_UPSELL_GAME_PLAYING) },
    ],
  }),

  getSignIn: () => ({
    picture: { src: signInPicture, width: 231, height: 160 },
    title: intl.string(t.CONNECTIONS_XBOX_SIGN_IN_TITLE),
    body: intl.string(t.CONNECTIONS_XBOX_SIGN_IN_DESCRIPTION),
  }),

  getWaiting: () => ({
    picture: { src: waitingPicture, width: 231, height: 172 },
    title: intl.string(t.XBOX_DETAILS_TITLE_WAITING),
    body: intl.string(t.XBOX_DETAILS_BODY_WAITING),
  }),

  getFailed: () => ({
    title: intl.string(t.CONNECT_XBOX_ERROR_TITLE),
    body: intl.string(t.CONNECT_XBOX_ERROR_BODY),
  }),

  getLinked: () => ({
    picture: { src: linkedPicture, width: 124, height: 160 },
    title: intl.string(t.CONNECT_XBOX_SUCCESS_TITLE),
    body: intl.string(t.CONNECT_XBOX_SUCCESS_BODY),
    content: <XboxAppHint />,
  }),
};
