import type { ModalSamples } from '@/features/modal-gallery';
import { openSettings } from './lib/openSettings';

export const samples: ModalSamples = {
  title: 'Settings',
  modals: {
    'User settings': () => openSettings(),
    Profiles: () => openSettings('profile_panel'),
    Account: () => openSettings('account_panel'),
    'Multi-Factor Authentication': () => openSettings('multi_factor_authentication'),
    'Logged-in Devices': () => openSettings('sessions_panel'),
    'Account Standing': () => openSettings('account_standing_panel'),
    'Data & Privacy': () => openSettings('data_and_privacy_panel'),
    'Messaging Permissions': () => openSettings('messaging_permissions_panel'),
    Notifications: () => openSettings('notifications_panel'),
    'Voice & Video': () => openSettings('voice_and_video_panel'),
    System: () => openSettings('system_panel'),
    'Server Boost': () => openSettings('premium_guild_subscriptions_panel'),
    Subscriptions: () => openSettings('subscriptions_panel'),
    Nitro: () => openSettings('nitro_panel'),
    'Gift Inventory': () => openSettings('gift_panel'),
    Billing: () => openSettings('billing_panel'),
    'Language & Time': () => openSettings('language_and_time_panel'),
    'Activity Privacy': () => openSettings('activity_privacy_panel'),
    'Connected Apps': () => openSettings('connected_apps_panel'),
    Appearance: () => openSettings('appearance_panel'),
    Accessibility: () => openSettings('accessibility_panel'),
    Extras: () => openSettings('client_extras_panel'),
    Developer: () => openSettings('developer_panel'),
  },
};
