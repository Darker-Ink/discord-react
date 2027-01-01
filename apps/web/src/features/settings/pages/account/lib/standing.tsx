import { intl, t } from '@discord/i18n';
import { StandingState } from '@discord/core';
import { TrailingText } from '@/features/settings/components/common/TrailingText';
import { AccountStandingPage } from '@/features/settings/pages/account/components/AccountStandingPage';
import { useStandingState } from '@/features/settings/pages/account/hooks/useStanding';
import { category, custom, nestedPage, page } from '@/features/settings/lib/nodes/define';
import { client } from '@/shared/lib/client';
import { openInNewTab } from './openInNewTab';
import { getStandingLook, GUIDELINES_URL, TERMS_URL, UNKNOWN_STANDING } from './standingStates';

const useLook = () => getStandingLook(useStandingState() ?? 0);

const useDescription = () => {
  const state = useStandingState();

  if (state === undefined) {
    return intl.string(t.USER_SETTINGS_NESTED_ACCOUNT_LOADING_DESCRIPTION);
  }

  if (state === StandingState.AllGood) {
    return intl.format(t.SAFETY_HUB_ACCOUNT_STANDING_ALL_GOOD_DESCRIPTION_V2, {
      termsOfService: openInNewTab(TERMS_URL),
      communityGuidelines: openInNewTab(GUIDELINES_URL),
    });
  }

  const description = getStandingLook(state)?.description;

  return description && intl.string(description);
};

const StandingName = () => {
  const look = useLook();

  return (
    <TrailingText>
      {look ? intl.formatToPlainString(look.name, { hook: (text) => text }) : intl.string(t.LOADING)}
    </TrailingText>
  );
};

const standingPage = nestedPage({
  key: 'account_standing_nested_panel',
  title: t.PRIVACY_AND_SAFETY_TAB_TITLE_ACCOUNT_STANDING,
  useDescription,
  useLeadingIcon: () => useLook()?.row ?? UNKNOWN_STANDING,
  useTrailing: () => <StandingName />,
  onShow: () => void client.account.loadStanding(),

  page: page({
    key: 'account_standing_panel',
    title: t.PRIVACY_AND_SAFETY_TAB_TITLE_ACCOUNT_STANDING,
    items: [
      category({
        key: 'account_standing_nested_category',
        items: [
          custom({
            key: 'account_standing_setting',
            getSearchTerms: () => [intl.string(t.PRIVACY_AND_SAFETY_TAB_TITLE_ACCOUNT_STANDING)],
            Component: AccountStandingPage,
          }),
        ],
      }),
    ],
  }),
});

export const standingCategory = category({
  key: 'account_standing_category',
  title: t.PRIVACY_AND_SAFETY_TAB_TITLE_ACCOUNT_STANDING,
  items: [standingPage],
});
