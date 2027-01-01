import { defineModal } from '@/features/modals';
import { discardEmoji, emojiModal } from './lib/emojiModal';
import * as confirms from './lib/settingsConfirms';

export const serverSettingsModals = {
  ...confirms,

  /** For accounts without multi-factor authentication. */
  deleteServerByName: defineModal(() =>
    import('./components/DeleteServerModal').then((module) => module.DeleteServerModal),
  ),

  transferOwnership: defineModal(() =>
    import('./components/TransferOwnershipModal').then((module) => module.TransferOwnershipModal),
  ),

  enableCommunity: defineModal(() =>
    import('./components/EnableCommunityModal').then((module) => module.EnableCommunityModal),
  ),

  riskyPermissions: defineModal(() =>
    import('./components/RiskyPermissionsModal').then((module) => module.RiskyPermissionsModal),
  ),

  welcomeMessage: defineModal(() =>
    import('./components/WelcomeMessageModal').then((module) => module.WelcomeMessageModal),
  ),

  emoji: emojiModal,
  discardEmoji,
  sticker: defineModal(() => import('./components/sticker/StickerModal').then((module) => module.StickerModal)),
  sound: defineModal(() => import('./components/sound/SoundModal').then((module) => module.SoundModal)),
  roleIcon: defineModal(() => import('./components/role-icon/RoleIconModal').then((module) => module.RoleIconModal)),

  addRoleLink: defineModal(() =>
    import('./pages/roles/components/links/AddRoleLinkModal').then((module) => module.AddRoleLinkModal),
  ),

  commandPermissions: defineModal(() =>
    import('./pages/integrations/components/app/CommandPermissionsModal').then(
      (module) => module.CommandPermissionsModal,
    ),
  ),

  addOverrides: defineModal(() =>
    import('./pages/integrations/components/app/AddOverridesModal').then((module) => module.AddOverridesModal),
  ),

  /** Why a server can't be in Server Discovery yet. */
  serverActivity: defineModal(() =>
    import('./pages/access/components/discovery/ActivityModal').then((module) => module.ActivityModal),
  ),

  resource: defineModal(() => import('./components/ResourceModal').then((module) => module.ResourceModal)),

  onboardingAnswer: defineModal(() =>
    import('./components/OnboardingAnswerModal').then((module) => module.OnboardingAnswerModal),
  ),

  textQuestion: defineModal(() => import('./components/TextQuestionModal').then((module) => module.TextQuestionModal)),

  choiceQuestion: defineModal(() =>
    import('./components/ChoiceQuestionModal').then((module) => module.ChoiceQuestionModal),
  ),
};
