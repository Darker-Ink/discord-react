import { intl, t } from '@discord/i18n';
import { category, custom, toggle } from '@/features/settings/lib/nodes/define';
import { accountSetting } from '@/features/settings/lib/values';
import { ServerJoiningHint } from '@/features/settings/pages/activity-privacy/components/ServerJoiningHint';

const friends = toggle({
  key: 'activity_privacy_friends_join_setting',
  title: t.ACTIVITY_SHARING_ALLOW_FRIENDS_TO_JOIN_MY_GAME,
  description: t.ACTIVITY_SHARING_ALLOW_FRIEND_JOIN_WITHOUT_REQUEST,
  ...accountSetting('allowActivityJoinFriends'),
});

const voiceChannels = toggle({
  key: 'activity_privacy_voice_join_setting',
  title: t.ACTIVITY_SHARING_ALLOW_VC_JOIN_WITHOUT_REQUEST,
  description: t.ACTIVITY_SHARING_ALLOW_VC_JOIN_WITHOUT_REQUEST_DESCRIPTION,
  ...accountSetting('allowActivityJoinVoiceChannel'),
});

const servers = custom({ key: 'activity_privacy_game_joining_blurb', Component: ServerJoiningHint });

export const joiningCategory = category({
  key: 'activity_sharing_game_joining_category',
  title: t.ACTIVITY_SHARING_WHO_CAN_JOIN_CATEGORY_TITLE,
  description: t.ACTIVITY_PRIVACY_GAME_JOINING_CATEGORY_SUBTITLE,
  getSearchTerms: () => [intl.string(t.ACTIVITY_PARTY_PRIVACY)],
  items: [friends, voiceChannels, servers],
});
