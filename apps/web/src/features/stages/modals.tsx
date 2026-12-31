import { defineModal } from '@/features/modals';
import { speakInvite } from './lib/speakInvite';
import * as confirms from './lib/stageConfirms';

export const stageModals = {
  ...confirms,
  speakInvite,
  topic: defineModal(() => import('./components/StageTopicModal').then((module) => module.StageTopicModal)),
  welcome: defineModal(() => import('./components/StageWelcomeModal').then((module) => module.StageWelcomeModal)),

  moderators: defineModal(() =>
    import('./components/StageModeratorsModal').then((module) => module.StageModeratorsModal),
  ),
};
