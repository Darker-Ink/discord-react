import { HelpArticle } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Anchor, Text, TvIcon } from 'discord-mana';
import { helpArticle } from '@/shared/lib/helpArticle';
import introPicture from '@/features/two-way-link/assets/crunchyroll.webp';
import linkedPicture from '@/features/two-way-link/assets/crunchyroll-linked.webp';
import signInPicture from '@/features/two-way-link/assets/crunchyroll-sign-in.webp';
import waitingPicture from '@/features/two-way-link/assets/crunchyroll-waiting.webp';
import type { PlatformLink } from './types';

export const crunchyrollLink: PlatformLink = {
  request: {
    clientId: '981509069309354054',
    responseType: 'code',
    scopes: ['activities.write', 'email', 'identify'],
  },

  getIntro: () => ({
    picture: { src: introPicture, width: 234, height: 152 },
    title: intl.string(t.CONNECT_CRUNCHYROLL_LANDING_TITLE),
    body: intl.string(t.CONNECT_CRUNCHYROLL_LANDING_BODY),
    benefits: [{ icon: TvIcon, label: intl.string(t.CONNECT_CRUNCHYROLL_DISPLAY_SHOW_VALUE_PROP) }],
    helpURL: helpArticle(HelpArticle.CrunchyrollConnection),
  }),

  getSignIn: () => ({
    picture: { src: signInPicture, width: 152, height: 123 },
    title: intl.string(t.CRUNCHYROLL_DETAILS_TITLE),
    body: intl.string(t.CRUNCHYROLL_DETAILS_BODY),
    address: 'https://crunchyroll.com',
  }),

  getWaiting: () => ({
    picture: { src: waitingPicture, width: 168, height: 124 },
    title: intl.string(t.CRUNCHYROLL_DETAILS_TITLE_WAITING),
    body: intl.string(t.CRUNCHYROLL_DETAILS_BODY_WAITING),
  }),

  getFailed: () => ({
    title: intl.string(t.CONNECT_CRUNCHYROLL_ERROR_TITLE),
    body: intl.string(t.CONNECT_CRUNCHYROLL_ERROR_BODY),
  }),

  getLinked: () => ({
    picture: { src: linkedPicture, width: 224, height: 104 },
    title: intl.string(t.CONNECT_CRUNCHYROLL_SUCCESS_TITLE),
    body: intl.string(t.CONNECT_CRUNCHYROLL_SUCCESS_BODY),

    content: (
      <Text variant="body-sm/medium" color="text-default">
        <Anchor href={helpArticle(HelpArticle.CrunchyrollConnection)}>{intl.string(t.LEARN_MORE)}</Anchor>
      </Text>
    ),
  }),
};
