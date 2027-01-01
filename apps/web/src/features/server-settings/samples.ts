import type { GuildCommand, Integration, Role } from '@discord/core';
import {
  GuildDefaultMessageNotifications,
  GuildExplicitContentFilter,
  GuildVerificationLevel,
  PermissionFlagsBits,
  StickerFormatType,
  type APIWebhook,
} from 'discord-api-types/v10';
import { sampleChannels, sampleGuild, sampleRoles, sampleUsers, type ModalSamples } from '@/features/modal-gallery';
import { createElement } from 'react';
import { ViewedRolesBar } from './components/viewed-roles/ViewedRolesBar';
import { closeLayer, hasLayer, openLayer } from '@/features/settings';
import { client } from '@/shared/lib/client';
import { loadCommandPermissions } from './pages/integrations/lib/commandPermissions';
import type { IntegrationApp } from './pages/integrations/lib/groupIntegrations';
import { removeApp } from './pages/integrations/lib/removeApp';
import { deleteWebhook, unfollowChannel } from './pages/integrations/lib/webhookActions';
import { openServerSettings } from './lib/openServerSettings';
import type { ServerPageKey } from './lib/pageList';
import type { OnboardingQuestion } from './lib/onboarding';
import { serverSettingsStore } from './lib/serverSettingsStore';
import { changeViewedRoles, stopViewing } from './lib/viewAsRole';
import { serverSettingsModals } from './modals';

const { KickMembers, ManageMessages, MentionEveryone } = PermissionFlagsBits;

const channels = Object.values(sampleChannels);

const everyoneRole: Role = {
  id: sampleGuild.id,
  name: '@everyone',
  color: 0,
  colors: { primary_color: 0, secondary_color: null, tertiary_color: null },
  position: 0,
  permissions: String(ManageMessages | MentionEveryone),
  hoist: false,
  managed: false,
  mentionable: false,
  flags: 0,
};

const sound = { sound_id: '701', name: 'airhorn', volume: 0.8, emoji_id: null, emoji_name: '📯' };

const guild = {
  ...sampleGuild,
  features: [],
  verification_level: GuildVerificationLevel.None,
  explicit_content_filter: GuildExplicitContentFilter.Disabled,
  default_message_notifications: GuildDefaultMessageNotifications.AllMessages,
  public_updates_channel_id: null,
  safety_alerts_channel_id: null,
};

const question: OnboardingQuestion = {
  id: '801',
  title: 'What brings you here?',
  single_select: false,
  options: [
    {
      id: '811',
      title: 'Sharing art',
      description: 'Post what you make',
      channel_ids: [sampleChannels.artwork.id],
      role_ids: ['302'],
      emoji: { id: null, name: '🎨' },
    },
  ],
};

const onboarding = {
  guildId: guild.id,
  channels,
  roles: sampleRoles.map((role) => (role.id === '302' ? { ...role, permissions: String(KickMembers) } : role)),
  questions: [question],
  question,
  onSave: () => {},
};

const servers = [
  { id: guild.id, name: guild.name, icon: null, freeSlots: 32, freeAnimatedSlots: 50 },
  { id: '201', name: 'Pixel Club', icon: null, freeSlots: 0, freeAnimatedSlots: 3 },
];

const createImage = () => {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="320" height="240" viewBox="0 0 320 240">
      <circle cx="160" cy="120" r="110" fill="#f0b232" />
      <circle cx="120" cy="95" r="14" fill="#1e1f22" />
      <circle cx="200" cy="95" r="14" fill="#1e1f22" />
      <path d="M100 145a65 60 0 0 0 120 0z" fill="#1e1f22" />
    </svg>
  `;

  return new File([svg], 'big grin.svg', { type: 'image/svg+xml' });
};

const openTransfer = (needsEmailCode: boolean) =>
  serverSettingsModals.transferOwnership.open({
    guild,
    owner: sampleUsers.me,
    newOwner: sampleUsers.nelly,
    needsEmailCode,
  });

const sampleWebhook = {
  id: '1100000000000000001',
  type: 1,
  name: 'Captain Hook',
  avatar: null,
  channel_id: '401',
} as unknown as APIWebhook;

const sampleAppId = '1029384756102938475';

const sampleIntegration = {
  id: '1100000000000000003',
  type: 'discord',
  application: { id: sampleAppId, name: 'Soup Bot', icon: null },
} as Integration;

const sampleCommand = {
  id: '1200000000000000001',
  type: 1,
  application_id: sampleAppId,
  name: 'soup',
  description: 'Finds a soup',
} as GuildCommand;

const openCommandPermissions = async () => {
  loadCommandPermissions(guild.id, sampleAppId);

  await serverSettingsModals.commandPermissions.open({
    guild: client.stores.guilds.getState().guilds[guild.id]!,
    app: sampleIntegration.application as IntegrationApp,
    command: sampleCommand,
  });
};

const closeLayers = () => {
  while (hasLayer()) {
    closeLayer();
  }
};

/** One that's still open goes first, so that it starts afresh. */
const openPage = (page: ServerPageKey) => () => {
  stopViewing(guild.id);
  closeLayers();
  openServerSettings(guild.id, page);
};

export const samples: ModalSamples = {
  title: 'Server settings',
  modals: {
    'Server Profile': openPage('profile'),
    Engagement: openPage('engagement'),
    'Boost Perks': openPage('boost-perks'),
    'Emoji page': openPage('emoji'),
    'Stickers page': openPage('stickers'),
    'Soundboard page': openPage('soundboard'),
    Invites: openPage('invites'),
    'Server tag page': openPage('tag'),
    'Access page': openPage('access'),
    'Integrations page': openPage('integrations'),
    'Delete webhook': () => deleteWebhook.open({ guildId: guild.id, webhook: sampleWebhook }),
    'Unfollow channel': () => unfollowChannel.open({ guildId: guild.id, webhook: sampleWebhook }),
    'Remove app': () => removeApp.open({ guildId: guild.id, integration: sampleIntegration }),
    'Command permissions': openCommandPermissions,
    'Audit log page': openPage('audit-log'),
    'Bans page': openPage('bans'),
    'Safety page': openPage('safety'),
    'AutoMod page': openPage('automod'),
    'Community page': openPage('community'),
    'Onboarding page': openPage('onboarding'),
    'Insights page': openPage('insights'),
    'Server template page': openPage('template'),
    'Roles page': openPage('roles'),

    // The settings aren't open then, so "Back" has to open them.
    'Viewing as a role': () => {
      closeLayers();
      serverSettingsStore.setState({ guildId: '' });
      changeViewedRoles(guild.id, ['302']);
      void openLayer(() => Promise.resolve(() => createElement(ViewedRolesBar, { guildId: guild.id })));
    },

    'Delete server': () => serverSettingsModals.deleteServer.open({ guild }),
    'Delete server, without MFA': () => serverSettingsModals.deleteServerByName.open({ guild }),
    'Transfer ownership': () => openTransfer(false),
    'Transfer ownership, without MFA': () => openTransfer(true),

    'Upload emoji': () => serverSettingsModals.emoji.open({ image: createImage(), guildId: guild.id, servers }),
    'Discard emoji': () => serverSettingsModals.discardEmoji.open({ onDiscard: () => {} }),
    'Upload sticker': () => serverSettingsModals.sticker.open({ guild }),

    'Edit sticker': () =>
      serverSettingsModals.sticker.open({
        guild,
        sticker: {
          id: '749054660769218631',
          name: 'Wave',
          description: 'Wumpus waves hello',
          tags: '👋',
          format_type: StickerFormatType.Lottie,
        },
      }),

    'Upload sound': () => serverSettingsModals.sound.open({ guildId: guild.id }),
    'Upload sound, any server': () => serverSettingsModals.sound.open({ servers }),
    'Edit sound': () => serverSettingsModals.sound.open({ guildId: guild.id, sound }),
    'Role icon': () => serverSettingsModals.roleIcon.open({ guildId: guild.id, onSelect: () => {} }),

    'Welcome message': () =>
      serverSettingsModals.welcomeMessage.open({ authors: [sampleUsers.me, sampleUsers.nelly], onSave: () => {} }),

    'Enable Community': () => serverSettingsModals.enableCommunity.open({ guild, everyoneRole, channels }),
    'Disable Community': () => serverSettingsModals.disableCommunity.open({ onConfirm: () => {} }),
    'Risky permissions': () => serverSettingsModals.riskyPermissions.open({ guild, everyoneRole }),

    'Onboarding answer, new': () => serverSettingsModals.onboardingAnswer.open(onboarding),

    'Onboarding answer': () =>
      serverSettingsModals.onboardingAnswer.open({ ...onboarding, answer: question.options[0], onRemove: () => {} }),

    'Answers to dropdown': () => serverSettingsModals.answersToDropdown.open({ onConfirm: () => {} }),
    'Advanced onboarding': () => serverSettingsModals.enableAdvancedOnboarding.open({ guildId: guild.id }),
    'Leave advanced onboarding': () => serverSettingsModals.disableAdvancedOnboarding.open({ guildId: guild.id }),

    'Server guide resource': () =>
      serverSettingsModals.resource.open({
        channels,
        resource: { channel_id: sampleChannels.announcements.id, title: 'News', description: '', icon: null },
        onSave: () => {},
        onRemove: () => {},
      }),

    'Paragraph question': () => serverSettingsModals.textQuestion.open({ type: 'PARAGRAPH', onSave: () => {} }),
    'Short answer question': () => serverSettingsModals.textQuestion.open({ type: 'TEXT_INPUT', onSave: () => {} }),

    'Multiple choice question': () =>
      serverSettingsModals.choiceQuestion.open({
        question: {
          field_type: 'MULTIPLE_CHOICE',
          label: 'How did you find us?',
          required: true,
          choices: ['A friend', 'Server Discovery', 'Social media'],
        },
        onSave: () => {},
      }),

    'Delete template': () =>
      serverSettingsModals.deleteServerTemplate.open({ guildId: guild.id, code: 'hgM48av5Q69A' }),

    'Delete sound': () => serverSettingsModals.deleteSoundboardSound.open({ guildId: guild.id, sound }),
    'Entire server exclusive': () => serverSettingsModals.entireServerExclusive.open({}),
  },
};
