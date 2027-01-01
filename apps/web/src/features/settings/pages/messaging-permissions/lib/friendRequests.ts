import { t } from '@discord/i18n';
import { category, fieldSet, toggle } from '@/features/settings/lib/nodes/define';
import { accountSetting, inverted, type ValueSource } from '@/features/settings/lib/values';
import { useHidesRequestNotes } from '@/shared/hooks/useHidesRequestNotes';
import { client } from '@/shared/lib/client';
import { allows, withSource, type FriendSource } from './friendSources';

const sources = accountSetting('friendSourceFlags');

const sourceSetting = (source: FriendSource): ValueSource<boolean> => ({
  useValue: () => allows(sources.useValue(), source),
  setValue: (isAllowed) => sources.setValue(withSource(client.settings.get('friendSourceFlags'), source, isAllowed)),
});

const everyone = toggle({
  key: 'friend_requests_everyone_setting',
  title: t.PRIVACY_AND_SAFETY_FRIEND_REQUESTS_SOURCE_ALL,
  ...sourceSetting('Everyone'),
});

const friendsOfFriends = toggle({
  key: 'friend_requests_mutual_friends_setting',
  title: t.PRIVACY_AND_SAFETY_FRIEND_REQUESTS_SOURCE_MUTUAL_FRIENDS,
  ...sourceSetting('MutualFriends'),
});

const serverMembers = toggle({
  key: 'friend_requests_mutual_guilds_setting',
  title: t.PRIVACY_AND_SAFETY_FRIEND_REQUESTS_SOURCE_MUTUAL_GUILDS,
  description: t.PRIVACY_AND_SAFETY_FRIEND_REQUESTS_SOURCE_MUTUAL_GUILDS_SUBTITLE,
  ...sourceSetting('MutualGuilds'),
});

const notes = toggle({
  key: 'friend_requests_notes_setting',
  title: t.PRIVACY_AND_SAFETY_FRIEND_REQUEST_NOTE_TITLE,
  description: t.PRIVACY_AND_SAFETY_FRIEND_REQUEST_NOTE_SUBTITLE,

  ...inverted({
    useValue: useHidesRequestNotes,
    setValue: (isHidden) => client.settings.set('hideFriendRequestNotes', isHidden),
  }),
});

export const friendRequestsCategory = category({
  key: 'friend_requests_category',
  title: t.FRIEND_REQUEST_CATEGORY_TITLE,
  description: t.PRIVACY_AND_SAFETY_FRIEND_REQUESTS_CATEGORY_SUBTITLE,
  sidebarTitle: t.FRIEND_REQUESTS,
  items: [
    fieldSet({
      key: 'friend_requests_fieldset',
      title: t.ALLOW_FRIEND_REQUESTS_FROM_FIELDSET_TITLE,
      items: [everyone, friendsOfFriends, serverMembers],
    }),
    notes,
  ],
});
