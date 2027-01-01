import {
  ActivityRestriction,
  hasTeenDefault,
  isKnownAdult,
  isKnownTeen,
  ProfileVisibility,
  TeenDefault,
} from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useOrderedGuilds } from '@/features/guild-list';
import { GuildStack } from '@/features/settings/components/common/GuildStack';
import { getAffectedServers, isStricter } from '@/features/settings/lib/affectedServers';
import { createTeenNotice, createUnconfirmedNotice } from '@/features/settings/lib/ageNotices';
import { category, link, radio, related, toggle } from '@/features/settings/lib/nodes/define';
import { accountSetting } from '@/features/settings/lib/values';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { helpArticle } from '@/shared/lib/helpArticle';
import { shareActivityToo } from './shareActivityToo';

const PROFILE_PRIVACY_ARTICLE = '38859942749463-Profile-Privacy-Setting-on-Discord';

const OPTIONS = [
  {
    value: ProfileVisibility.FRIENDS_AND_ALL_GUILDS,
    name: t.PROFILE_PRIVACY_FRIENDS_AND_ALL_GUILDS,
    description: t.PROFILE_PRIVACY_FRIENDS_AND_ALL_GUILDS_DESC,

    /** How activity is shared with the same people. */
    restriction: ActivityRestriction.ACTIVITY_STATUS_OFF,
  },
  {
    value: ProfileVisibility.FRIENDS_AND_SMALL_GUILDS,
    name: t.PROFILE_PRIVACY_FRIENDS_AND_SMALL_GUILDS,
    description: t.PROFILE_PRIVACY_FRIENDS_AND_SMALL_GUILDS_DESC,
    restriction: ActivityRestriction.ACTIVITY_STATUS_ON_FOR_LARGE_GUILDS,
  },
  {
    value: ProfileVisibility.FRIENDS_ONLY,
    name: t.PROFILE_PRIVACY_FRIENDS_ONLY,
    description: t.PROFILE_PRIVACY_FRIENDS_ONLY_DESC,
    restriction: ActivityRestriction.ACTIVITY_STATUS_ON,
  },
];

const getOption = (value: ProfileVisibility) => OPTIONS.find((option) => option.value === value) ?? OPTIONS[0];

const visibility = accountSetting('profileVisibility');

/** Asks to change activity the same way, when it's going in the same direction. */
const suggestActivityChange = (from: ProfileVisibility, to: ProfileVisibility) => {
  const { name, restriction } = getOption(to);
  const current = client.settings.get('defaultGuildsActivityRestricted');

  if (isStricter(getOption(from).restriction, restriction) !== isStricter(current, restriction)) {
    return;
  }

  const affected = getAffectedServers(current, restriction);

  if (affected) {
    void shareActivityToo.open({ affected, restriction, name: intl.string(name).toLowerCase() });
  }
};

/** Where the law says so, only adults can change who sees their profile. */
const useIsLocked = () => {
  const isLimited = useClientStore('account', (account) => hasTeenDefault(account, TeenDefault.FriendsOnlyProfile));
  const isAdult = useClientStore('currentUser', ({ user }) => isKnownAdult(user));

  return isLimited && !isAdult;
};

const useNotice = () => {
  const isLocked = useIsLocked();
  const isTeen = useClientStore('currentUser', ({ user }) => isKnownTeen(user));

  if (!isLocked) {
    return undefined;
  }

  return isTeen ? createTeenNotice() : createUnconfirmedNotice();
};

const profileVisibility = radio({
  key: 'profile_privacy_setting',
  title: t.PROFILE_PRIVACY_TITLE,
  useValue: visibility.useValue,
  useIsDisabled: useIsLocked,

  setValue: (value) => {
    const previous = client.settings.get('profileVisibility');

    visibility.setValue(value);
    suggestActivityChange(previous, value);
  },

  useOptions: () =>
    OPTIONS.map(({ value, name, description }) => ({
      value,
      name: intl.string(name),
      desc: intl.string(description),
    })),
});

const shareUpdates = toggle({
  key: 'notify_friends_on_profile_update_setting',
  title: t.NOTIFY_FRIENDS_ABOUT_PROFILE_UPDATES,
  description: t.NOTIFY_FRIENDS_ABOUT_PROFILE_UPDATES_DESCRIPTION,
  ...accountSetting('notifyFriendsOnProfileUpdate'),
});

const restrictedGuildIds = accountSetting('activityRestrictedGuildIds');

const useSharingGuilds = () => {
  const restricted = restrictedGuildIds.useValue();

  return useOrderedGuilds().filter(({ id }) => !restricted.includes(id));
};

const activityPrivacyLink = link({
  key: 'profile_privacy_to_activity_privacy_navigator',
  to: 'activity_privacy_panel',

  useDescription: () => {
    const [first, ...others] = useSharingGuilds();

    if (!first) {
      return intl.format(t.PROFILE_PRIVACY_ACTIVITY_SHARING_SUMMARY_NONE, {});
    }

    return others.length === 0
      ? intl.format(t.PROFILE_PRIVACY_ACTIVITY_SHARING_SUMMARY_SINGLE, { guildName: first.name })
      : intl.format(t.PROFILE_PRIVACY_ACTIVITY_SHARING_SUMMARY, { guildName: first.name, count: others.length });
  },

  useTrailing: () => {
    const guilds = useSharingGuilds();

    return guilds.length > 0 ? <GuildStack guilds={guilds} /> : undefined;
  },
});

export const profilePrivacyCategory = category({
  key: 'profile_privacy_category',
  title: t.PROFILE_PRIVACY_CATEGORY_TITLE,
  useDescription: () => intl.format(t.PROFILE_PRIVACY_SUBTITLE, { learnMoreUrl: helpArticle(PROFILE_PRIVACY_ARTICLE) }),
  useNotice,
  items: [
    profileVisibility,
    shareUpdates,
    related({ key: 'profile_privacy_related_settings', items: [activityPrivacyLink] }),
  ],
});
