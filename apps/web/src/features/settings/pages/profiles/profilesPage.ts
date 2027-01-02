import { intl, t } from '@discord/i18n';
import { category, custom, page } from '@/features/settings/lib/nodes/define';
import { ProfileBar } from './components/ProfileBar';
import { Profiles } from './components/Profiles';
import { EditProfilesItem } from './components/sidebar/EditProfilesItem';
import { OwnAvatarIcon } from './components/sidebar/OwnAvatarIcon';
import { useHasProfileChanges } from '@/features/profile-form/hooks/useHasProfileChanges';
import { discardProfileChanges, profileStore } from '@/features/profile-form/lib/profileStore';
import { windowStore } from '@/features/settings/lib/navigation/windowStore';

// The next time the settings open, it's the main profile again.
windowStore.subscribe(({ page }, { page: pageBefore }) => {
  if (pageBefore !== undefined && page === undefined) {
    profileStore.setState({ tab: 'main' });
  }
});

const SEARCH_TERMS = [
  t.USER_SETTINGS_PROFILES,
  t.EDIT_PROFILES,
  t.MAIN_PROFILE,
  t.USER_SETTINGS_USER_PROFILE,
  t.EDIT_PROFILE_CATEGORY_GUILD_IDENTITY,
  t.USER_SETTINGS_AVATAR,
  t.USER_SETTINGS_PROFILE_BANNER,
  t.USER_SETTINGS_PROFILE_THEME,
];

export const profilesPage = page({
  key: 'profile_panel',
  title: t.USER_SETTINGS_PROFILES,
  icon: OwnAvatarIcon,
  SidebarContent: EditProfilesItem,
  unsavedChanges: { useHasChanges: useHasProfileChanges, Bar: ProfileBar },
  onShow: () => discardProfileChanges,

  items: [
    category({
      key: 'profile_category',

      items: [
        custom({
          key: 'profile_setting',
          Component: Profiles,
          getSearchTerms: () => SEARCH_TERMS.map((term) => intl.string(term)),
        }),
      ],
    }),
  ],
});
