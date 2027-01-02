import { AgeGatedFeature, hasAgeGroup, isAgeGated } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Anchor } from 'discord-mana';
import type { ReactNode } from 'react';
import { ageCheckModals } from '@/features/age-checks';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { helpArticle } from '@/shared/lib/helpArticle';
import type { NoticeContent } from './nodes/types';

const AGE_CHECK_ARTICLE = '42178056096663#h_01M0XEC24HG29RFJ4C04NM3SXM';
const AGE_GROUPS_ARTICLE = '30326565624343';

/** Some countries have their own. */
const AGE_CHECK_ARTICLES: Record<string, string> = {
  AU: '38832004637207-Age-Assurance-for-Australian-Users',
  BR: '38860612202775-Age-Assurance-for-Brazilian-Users',
  GB: '33362401287959-Age-Assurance-for-UK-Users',
};

const openArticle = (id: string) => void window.open(helpArticle(id), '_blank', 'noopener');

const explainAgeChecks = () => {
  const { countryCode } = client.stores.account.getState();

  openArticle(AGE_CHECK_ARTICLES[countryCode ?? ''] ?? AGE_CHECK_ARTICLE);
};

/** The screen with the ways to do an age check. */
export const openAgeCheck = () => void ageCheckModals.ageCheck.open();

/** For someone who didn't show yet that they're an adult. */
export const createUnconfirmedNotice = (): NoticeContent => ({
  type: 'info',
  role: 'none',

  message: intl.format(t.TINY_BRONCO_CONTENT_FILTERS_NOTICE_UNVERIFIED, {
    handleOnAgeGatedContentHook: explainAgeChecks,
  }),

  action: { text: intl.string(t.TINY_BRONCO_POPOVER_CONFIRM_AGE), onClick: openAgeCheck },
});

export const createTeenNotice = (): NoticeContent => ({
  type: 'info',
  role: 'none',

  message: intl.format(t.TINY_BRONCO_CONTENT_FILTERS_NOTICE_TEEN_V2, {
    handleOnAgeGatedContentHook: () => openArticle(AGE_GROUPS_ARTICLE),
  }),
});

const SENSITIVE_MEDIA_ARTICLE = '18210995019671';

const createLink = (onClick: () => void) => {
  const renderLink = (text: ReactNode, key: string) => (
    <Anchor key={key} onClick={onClick}>
      {text}
    </Anchor>
  );

  return renderLink;
};

const openMediaArticle = () => openArticle(SENSITIVE_MEDIA_ARTICLE);

/** Where the law wants an age check, teens start with other settings, or the user is a teen. */
export const useAgeNotice = (): NoticeContent | undefined => {
  const isCheckNeeded = useClientStore('account', (account) => isAgeGated(account, AgeGatedFeature.ReactiveCheck));
  const hasTeenDefaults = useClientStore('account', ({ teenDefaults }) => teenDefaults !== 0);
  const isConfirmed = useClientStore('currentUser', ({ user }) => hasAgeGroup(user));
  const isTeen = useClientStore('currentUser', ({ user }) => user?.nsfw_allowed === false);

  if (isCheckNeeded && !isConfirmed) {
    return {
      type: 'info',
      role: 'status',
      message: intl.format(t.USER_SETTINGS_AGE_CONFIRMATION_NOTICE, { hook: createLink(openMediaArticle) }),
      action: { text: intl.string(t.TIGGER_PAWTECT_GUILD_CONFIRMATION_V2), onClick: openAgeCheck },
    };
  }

  if (hasTeenDefaults && !isConfirmed) {
    return {
      type: 'info',
      role: 'none',

      message: intl.format(t.USER_SETTINGS_CONTENT_AND_SOCIAL_AGE_VERIFICATION_NOTICE, {
        hook: createLink(openAgeCheck),
      }),
    };
  }

  return isTeen
    ? {
        type: 'info',
        role: 'none',
        message: intl.format(t.USER_SETTINGS_CONTENT_AND_SOCIAL_TEEN_NOTICE, { hook: createLink(openMediaArticle) }),
      }
    : undefined;
};
