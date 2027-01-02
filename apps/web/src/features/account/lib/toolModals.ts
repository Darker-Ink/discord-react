import { defineModal } from '@/features/modals';

export const QUICK_SWITCHER_KEY = 'quick-switcher';

/** `search` is usually `searchQuickSwitcher`. */
export const quickSwitcher = defineModal(
  () =>
    import('@/features/account/components/quick-switcher/QuickSwitcherModal').then(
      (module) => module.QuickSwitcherModal,
    ),
  { modalKey: QUICK_SWITCHER_KEY, instant: true },
);

export const KEYBOARD_SHORTCUTS_KEY = 'keyboard-shortcuts';

export const keyboardShortcuts = defineModal(
  () =>
    import('@/features/account/components/shortcuts/KeyboardShortcutsModal').then(
      (module) => module.KeyboardShortcutsModal,
    ),
  { modalKey: KEYBOARD_SHORTCUTS_KEY },
);

export const keyboardNavigation = defineModal(() =>
  import('@/features/account/components/shortcuts/KeyboardNavigationModal').then(
    (module) => module.KeyboardNavigationModal,
  ),
);

export const downloadApps = defineModal(() =>
  import('@/features/account/components/download/DownloadAppsModal').then((module) => module.DownloadAppsModal),
);

export const whatsNew = defineModal(() =>
  import('@/features/account/components/whats-new/WhatsNewModal').then((module) => module.WhatsNewModal),
);

export const connectHandle = defineModal(() =>
  import('@/features/account/components/connections/ConnectHandleModal').then((module) => module.ConnectHandleModal),
);

export const connectDomain = defineModal(() =>
  import('@/features/account/components/connections/ConnectDomainModal').then((module) => module.ConnectDomainModal),
);

export const shareTheme = defineModal(() =>
  import('@/features/account/components/themes/ShareThemeModal').then((module) => module.ShareThemeModal),
);

export const accountSwitcher = defineModal(() =>
  import('@/features/account/components/switcher/AccountSwitcherModal').then((module) => module.AccountSwitcherModal),
);

export const manageAccounts = defineModal(() =>
  import('@/features/account/components/switcher/ManageAccountsModal').then((module) => module.ManageAccountsModal),
);

export const addAccountModal = defineModal(() =>
  import('@/features/account/components/switcher/AddAccountModal').then((module) => module.AddAccountModal),
);
