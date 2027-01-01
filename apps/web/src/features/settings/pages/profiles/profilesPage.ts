import { intl, t } from '@discord/i18n';
import { category, custom, page } from '@/features/settings/lib/nodes/define';
import { ProfileBar } from './components/ProfileBar';
import { Profiles } from './components/Profiles';
import { EditProfilesItem } from './components/sidebar/EditProfilesItem';
import { useHasProfileChanges } from './hooks/useHasProfileChanges';
import { discardProfileChanges } from './lib/profileStore';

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
