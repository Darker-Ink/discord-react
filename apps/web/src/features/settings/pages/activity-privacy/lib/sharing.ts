import { intl, t } from '@discord/i18n';
import { category, toggle } from '@/features/settings/lib/nodes/define';
import { accountSetting } from '@/features/settings/lib/values';

const shareActivity = toggle({
  key: 'activity_privacy_setting',
  title: t.ACTIVITY_SHARING_SHARE_MY_ACTIVITY,
  description: t.ACTIVITY_SHARING_SHARE_INFO_INCLUDING_WHEN_AND_HOW_I_ENGAGE,
  ...accountSetting('showCurrentGame'),
});

const shareComingOnline = toggle({
  key: 'activity_privacy_notify_friends_online_setting',
  title: t.NOTIFY_FRIENDS_WHEN_I_COME_ONLINE_TITLE,
  description: t.NOTIFY_FRIENDS_WHEN_I_COME_ONLINE_DESCRIPTION,
  ...accountSetting('notifyFriendsOnComeOnline'),
});

const shareStreams = toggle({
  key: 'activity_privacy_notify_server_members_on_go_live_setting',
  title: t.NOTIFY_SERVER_MEMBERS_WHEN_I_START_STREAMING_TITLE,
  description: t.NOTIFY_SERVER_MEMBERS_WHEN_I_START_STREAMING_DESCRIPTION,
  ...accountSetting('notifyServerMembersOnGoLive'),
});

export const sharingCategory = category({
  key: 'activity_sharing_category',
  title: t.WHAT_ACTIVITY_I_SHARE,
  getSearchTerms: () => [intl.string(t.ACTIVITY_STATUS)],
  items: [shareActivity, shareComingOnline, shareStreams],
});
