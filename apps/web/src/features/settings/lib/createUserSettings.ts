import { t } from '@discord/i18n';
import { root, section } from '@/features/settings/lib/nodes/define';
import { accessibilityPage } from '@/features/settings/pages/accessibility/accessibilityPage';
import { billingPage } from '@/features/settings/pages/billing/billingPage';
import { appearancePage } from '@/features/settings/pages/appearance/appearancePage';
import { createExtrasPage } from '@/features/settings/pages/client/createExtrasPage';
import { giftsPage } from '@/features/settings/pages/gifts/giftsPage';
import { nitroPage } from '@/features/settings/pages/nitro/nitroPage';
import { pluginsPage } from '@/features/settings/pages/client/pluginsPage';
import { developerPage } from '@/features/settings/pages/developer/developerPage';
import { logOut } from '@/features/settings/pages/logOut';
import { accountPage } from '@/features/settings/pages/account/accountPage';
import { dataAndPrivacyPage } from '@/features/settings/pages/data-and-privacy/dataAndPrivacyPage';
import { messagingPermissionsPage } from '@/features/settings/pages/messaging-permissions/messagingPermissionsPage';
import { notificationsPage } from '@/features/settings/pages/notifications/notificationsPage';
import { voiceAndVideoPage } from '@/features/settings/pages/voice-and-video/voiceAndVideoPage';
import { serverBoostPage } from '@/features/settings/pages/server-boost/serverBoostPage';
import { subscriptionsPage } from '@/features/settings/pages/subscriptions/subscriptionsPage';
import { systemPage } from '@/features/settings/pages/system/systemPage';
import { languageAndTimePage } from '@/features/settings/pages/language-and-time/languageAndTimePage';
import { registeredGamesPage } from '@/features/settings/pages/registered-games/registeredGamesPage';
import { activityPrivacyPage } from '@/features/settings/pages/activity-privacy/activityPrivacyPage';
import { connectedAppsPage } from '@/features/settings/pages/connected-apps/connectedAppsPage';
import { profilesPage } from '@/features/settings/pages/profiles/profilesPage';

/**
 * Everything in the window, in the order of the sidebar. A page without anything in it doesn't show.
 */
export const createUserSettings = () =>
  root([
    section({
      key: 'profile_section',
      title: t.SETTINGS,
      isPinned: true,
      items: [profilesPage],
    }),

    section({
      key: 'user_section',
      title: t.USER_SETTINGS_USER_SECTION,
      isTitleHidden: true,
      items: [accountPage, dataAndPrivacyPage, messagingPermissionsPage, notificationsPage],
    }),

    section({
      key: 'billing_section',
      title: t.BILLING,
      items: [nitroPage, serverBoostPage, subscriptionsPage, giftsPage, billingPage],
    }),

    section({
      key: 'client_section',
      title: t.CLIENT_SETTINGS,
      items: [createExtrasPage(), pluginsPage],
    }),

    section({
      key: 'app_section',
      title: t.USER_SETTINGS_EXPERIENCE_SECTION,
      items: [voiceAndVideoPage, appearancePage, accessibilityPage, systemPage, languageAndTimePage],
    }),

    section({
      key: 'games_and_apps_section',
      title: t.USER_SETTINGS_GAMES_AND_APPS_SECTION,
      items: [registeredGamesPage, activityPrivacyPage, connectedAppsPage],
    }),

    section({
      key: 'utility_section',
      title: t.USER_SETTINGS_UTILITY_SECTION,
      isTitleHidden: true,
      items: [developerPage, logOut],
    }),
  ]);
