import { t } from '@discord-react/intl';
import { root, section } from '@/features/settings/lib/nodes/define';
import { accessibilityPage } from '@/features/settings/pages/accessibility/accessibilityPage';
import { appearancePage } from '@/features/settings/pages/appearance/appearancePage';
import { createExtrasPage } from '@/features/settings/pages/client/createExtrasPage';
import { developerPage } from '@/features/settings/pages/developer/developerPage';
import { logOut } from '@/features/settings/pages/logOut';

/** Everything in the window, in the order of the sidebar. Made each time it opens, because plugins can add to it. */
export const createUserSettings = () =>
  root([
    section({
      key: 'app_section',
      title: t.USER_SETTINGS_EXPERIENCE_SECTION,
      items: [appearancePage, accessibilityPage],
    }),

    section({
      key: 'client_section',
      title: t.CLIENT_SETTINGS,
      items: [createExtrasPage()],
    }),

    section({
      key: 'utility_section',
      title: t.USER_SETTINGS_UTILITY_SECTION,
      isTitleHidden: true,
      items: [developerPage, logOut],
    }),
  ]);
