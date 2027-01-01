import { ActivityRestriction } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { category, custom, link, radio, related } from '@/features/settings/lib/nodes/define';
import { accountSetting } from '@/features/settings/lib/values';
import { SharedServers } from '@/features/settings/pages/activity-privacy/components/SharedServers';
import { client } from '@/shared/lib/client';
import { getAffectedServers } from '@/features/settings/lib/affectedServers';
import { confirmServerUpdate } from './confirmServerUpdate';

const defaultRestriction = accountSetting('defaultGuildsActivityRestricted');

const newServers = radio<ActivityRestriction>({
  key: 'activity_sharing_per_guild_default_setting',
  title: t.ACTIVITY_SHARING_AUTOMATICALLY_SHARE,
  description: t.ACTIVITY_PRIVACY_FRIENDS_SHARING_DESCRIPTION,

  useOptions: () => [
    { name: intl.string(t.ACTIVITY_SHARING_SHARE_IN_ALL), value: ActivityRestriction.ACTIVITY_STATUS_OFF },
    {
      name: intl.string(t.ACTIVITY_SHARING_SHARE_WITH_200_OR_FEWER_MEMBERS),
      value: ActivityRestriction.ACTIVITY_STATUS_ON_FOR_LARGE_GUILDS,
    },
    { name: intl.string(t.ACTIVITY_SHARING_DO_NOT_SHARE), value: ActivityRestriction.ACTIVITY_STATUS_ON },
  ],

  useValue: defaultRestriction.useValue,

  setValue: (setting) => {
    const affected = getAffectedServers(client.settings.get('defaultGuildsActivityRestricted'), setting);

    defaultRestriction.setValue(setting);

    if (affected) {
      void confirmServerUpdate.open({ affected, setting });
    }
  },
});

const eachServer = custom({
  key: 'activity_sharing_per_guild_setting',
  getSearchTerms: () => [intl.string(t.ACTIVITY_SHARING_AUTOMATICALLY_SHARE)],
  Component: SharedServers,
});

const profilePrivacy = link({
  key: 'activity_privacy_to_profile_privacy_navigator',
  to: 'data_and_privacy_panel',
  description: t.ACTIVITY_PRIVACY_TO_PROFILE_PRIVACY_NAVIGATOR_SUBTITLE,
});

export const serversCategory = category({
  key: 'activity_sharing_per_guild_category',
  title: t.WHERE_I_SHARE_ACTIVITY,
  items: [newServers, eachServer, related({ key: 'activity_privacy_related_settings', items: [profilePrivacy] })],
});
