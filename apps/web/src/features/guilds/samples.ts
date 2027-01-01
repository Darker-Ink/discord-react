import { GuildFeature, GuildPremiumTier } from 'discord-api-types/v10';
import { sampleChannels, sampleGuild, sampleRoles, sampleUsers, type ModalSamples } from '@/features/modal-gallery';
import type { GuildNotificationSettings } from './lib/notificationSettings';
import type { VerificationForm } from './lib/verificationForm';
import { guildModals } from './modals';

const log = (...values: unknown[]) => console.info(...values);
const channels = Object.values(sampleChannels);

const notificationSettings: GuildNotificationSettings = {
  muted: false,
  message_notifications: 1,
  suppress_everyone: false,
  suppress_roles: false,
  mute_scheduled_events: false,
  mobile_push: true,
  notify_highlights: 2,
  channel_overrides: {
    [sampleChannels.general.id]: { muted: true, message_notifications: 0 },
    [sampleChannels.category.id]: { muted: false, message_notifications: 1 },
  },
};

const guild = { ...sampleGuild, features: [GuildFeature.Community], premium_tier: GuildPremiumTier.None };

const guildProfile = {
  ...sampleGuild,
  description: 'Soup, art and games.',
  online_count: 128,
  member_count: 3000,
};

const rulesForm: VerificationForm = {
  version: '2026-12-31T00:00:00.000Z',
  form_fields: [
    {
      field_type: 'TERMS',
      label: 'Read and agree to the server rules',
      required: true,
      values: ['Be kind.', 'No spam or self-promotion without permission from a **staff member**.'],
    },
  ],
};

const applicationForm: VerificationForm = {
  ...rulesForm,
  form_fields: [
    { field_type: 'TEXT_INPUT', label: 'What should we call you?', required: true },
    { field_type: 'PARAGRAPH', label: 'Tell us about your favorite soup', required: true },
    { field_type: 'MULTIPLE_CHOICE', label: 'Hot or cold?', required: true, choices: ['Hot', 'Cold', 'Both'] },
    ...rulesForm.form_fields,
  ],
};

const linkedRoles = [
  { ...sampleRoles[2], tags: { guild_connections: null } },
  { ...sampleRoles[3], tags: { guild_connections: null } },
];

const createRequirement = (roleId: string, ...connections: string[]) => ({
  role_id: roleId,
  rules: [connections.map((connection_type) => ({ connection_type }))],
});

const username = sampleUsers.me.global_name;

export const samples: ModalSamples = {
  title: 'Servers',
  modals: {
    'Create a server': () => guildModals.createServer.open({ username }),
    'Join a server': () => guildModals.createServer.open({ username, initialSlide: 'join' }),

    'Folder settings': () =>
      guildModals.folderSettings.open({ folder: { name: 'Games', color: 0xe91e63 }, onSave: log }),

    'Privacy settings': () =>
      guildModals.privacySettings.open({
        guild: sampleGuild,
        privacy: { directMessages: true, messageRequests: true, shareActivity: true, activityJoining: true },
        onChange: log,
      }),

    'Notification settings': () =>
      guildModals.notificationSettings.open({
        guild: sampleGuild,
        memberCount: 3000,
        channels,
        settings: notificationSettings,
        raidAlerts: { inApp: true, push: true },
      }),

    'Notification settings (no overrides)': () =>
      guildModals.notificationSettings.open({
        guild: sampleGuild,
        memberCount: 3000,
        channels,
        raidAlerts: { inApp: true, push: true },
        settings: { ...notificationSettings, channel_overrides: {} },
      }),

    'Notification settings (without unread settings)': () =>
      guildModals.notificationSettings.open({
        guild: sampleGuild,
        memberCount: 3000,
        channels,
        raidAlerts: { inApp: true, push: true },
        settings: notificationSettings,
        hasUnreadSettings: false,
      }),

    'Leave server': () => guildModals.leaveGuild.open({ guild: sampleGuild }),

    'Mark all as read': () => guildModals.markAllAsRead.open({ onConfirm: log }),

    'Welcome screen': () =>
      guildModals.welcomeScreen.open({
        guild: { ...guild, features: [GuildFeature.Community, GuildFeature.Verified] },
        channels,
        welcomeScreen: {
          description: 'A place for people who like soup.',
          welcome_channels: [
            { channel_id: sampleChannels.general.id, description: 'Say hi', emoji_id: null, emoji_name: '👋' },
            { channel_id: sampleChannels.artwork.id, description: 'Show your art', emoji_id: null, emoji_name: null },
          ],
        },
      }),

    Application: () => guildModals.application.open({ guild: guildProfile, form: applicationForm }),

    'Application, server with a color': () =>
      guildModals.application.open({
        guild: { ...guildProfile, brand_color_primary: '#e91e63' },
        form: applicationForm,
      }),

    'Agree to the rules': () =>
      guildModals.application.open({ guild: guildProfile, form: rulesForm, missingContact: 'email' }),

    'Application denied': () => guildModals.applicationDenied.open({ guild, reason: 'We only accept soup fans.' }),
    'Withdraw application': () => guildModals.withdrawApplication.open({ guild }),
    'Discard application': () => guildModals.discardApplication.open({ guildId: guild.id }),
    'Reject application': () => guildModals.rejectApplication.open({ guildId: guild.id, requestId: '900' }),
    'Pending applications': () => guildModals.pendingApplications.open({ count: 12, onAnswerAll: log }),
    'Too many pending applications': () => guildModals.pendingApplications.open({ count: 340, onAnswerAll: log }),
    'Edit server rules': () => guildModals.serverRules.open({ onSave: log }),

    'Verification level': () =>
      guildModals.verificationLevel.open({ guild: { id: guild.id, verification_level: 1 }, isCommunity: true }),

    'Discovery rules': () => guildModals.discoveryRules.open({ onConfirm: log }),

    'Security actions': () => guildModals.securityActions.open({ guildId: guild.id, incidents: null }),
    'Report a raid': () => guildModals.reportRaid.open({ guildId: guild.id }),
    'Resolve a raid': () => guildModals.resolveRaid.open({ guildId: guild.id, messageId: '500' }),

    'Adopt server tag': () => guildModals.adoptTag.open({ guild, tag: { tag: 'SOUP', badge: null } }),

    'Linked roles': () =>
      guildModals.linkedRoles.open({
        guildId: guild.id,
        roles: linkedRoles,
        memberRoleIds: [linkedRoles[1].id],
        requirements: [
          createRequirement(linkedRoles[0].id, 'github', 'steam'),
          createRequirement(linkedRoles[1].id, 'youtube'),
        ],
      }),

    'Required permissions': () => guildModals.requiredPermissions.open({ permissions: '1099511627814' }),
    'Limited features': () => guildModals.limitedFeatures.open({ guildName: guild.name }),
    'Server unavailable': () => guildModals.unavailableGuild.open({ guild }),
  },
};
