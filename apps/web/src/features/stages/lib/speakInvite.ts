import { defineModal } from '@/features/modals';

export const SPEAK_INVITE_KEY = 'speak-invite';

export const speakInvite = defineModal(
  () => import('@/features/stages/components/SpeakInviteModal').then((module) => module.SpeakInviteModal),
  { modalKey: SPEAK_INVITE_KEY },
);
