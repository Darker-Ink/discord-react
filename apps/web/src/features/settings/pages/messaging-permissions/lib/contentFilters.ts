import {
  AgeGatedFeature,
  hasAgeGroup,
  isAgeGated,
  isBlockedByAge,
  isKnownAdult,
  isKnownTeen,
} from '@discord/core';
import { intl, t } from '@discord/i18n';
import { openAgeCheck, useAgeNotice } from '@/features/settings/lib/ageNotices';
import { category, custom, link, related, toggle } from '@/features/settings/lib/nodes/define';
import { accountSetting } from '@/features/settings/lib/values';
import { MediaFilterTabs } from '@/features/settings/pages/messaging-permissions/components/MediaFilterTabs';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

const mediaFilters = custom({
  key: 'content_filters_setting',
  Component: MediaFilterTabs,

  getSearchTerms: () =>
    [
      t.USER_SETTINGS_SENSITIVE_CONTENT_FILTERS_TITLE,
      t.OBSCURED_CONTENT_SEARCH_TERM_FILTER,
      t.OBSCURED_CONTENT_SEARCH_TERM_BLUR,
      t.OBSCURED_CONTENT_SEARCH_TERM_SENSITIVE_CONTENT,
      t.OBSCURED_CONTENT_SEARCH_TERM_EXPLICIT,
      t.OBSCURED_CONTENT_SEARCH_TERM_GORE,
    ].map((message) => intl.string(message)),
});

/** Only for adults. Where an age check is needed, turning it on starts one. */
const adultsOnly = (name: 'viewNsfwCommands' | 'viewNsfwGuilds') => {
  const { useValue, setValue } = accountSetting(name);

  return {
    useValue: () => {
      const isOn = useValue();
      const isGated = useClientStore('account', (account) => isAgeGated(account, AgeGatedFeature.NsfwCommands));

      const isAllowed = useClientStore('currentUser', ({ user }) => {
        return user?.nsfw_allowed !== false && (!isGated || hasAgeGroup(user));
      });

      return isOn && isAllowed;
    },

    useIsDisabled: () => {
      const isGated = useClientStore('account', (account) => isAgeGated(account, AgeGatedFeature.NsfwCommands));

      return useClientStore('currentUser', ({ user }) => {
        const canCheckAge = isGated && !isKnownAdult(user) && !isKnownTeen(user);

        return user?.nsfw_allowed === false && !canCheckAge;
      });
    },

    setValue: (isOn: boolean) => {
      const { account, currentUser } = client.stores;

      if (isOn && isBlockedByAge(account.getState(), currentUser.getState().user, AgeGatedFeature.NsfwCommands)) {
        openAgeCheck();
      } else {
        setValue(isOn);
      }
    },
  };
};

const nsfwCommands = toggle({
  key: 'age_restricted_dm_setting',
  title: t.NSFW_DM_COMMANDS_TITLE,
  description: t.NSFW_DM_COMMANDS_SUBTITLE,
  ...adultsOnly('viewNsfwCommands'),
});

const nsfwGuildsOnPhone = toggle({
  key: 'age_restricted_ios_setting',
  title: t.NSFW_GUILDS_TOGGLE_HEADER,
  description: t.NSFW_GUILDS_TOGGLE_SUBTITLE_V2,
  ...adultsOnly('viewNsfwGuilds'),
});

const appearanceLink = link({
  key: 'content_filters_appearance_navigator',
  to: 'appearance_messages_category',
  description: t.CONTENT_FILTERS_APPEARANCE_NAVIGATOR_SUBTITLE,
});

export const contentFiltersCategory = category({
  key: 'content_category',
  title: t.CONTENT_FILTERS_CATEGORY_TITLE,
  useNotice: useAgeNotice,
  items: [
    mediaFilters,
    nsfwCommands,
    nsfwGuildsOnPhone,
    related({ key: 'content_filters_related_settings', items: [appearanceLink] }),
  ],
});
