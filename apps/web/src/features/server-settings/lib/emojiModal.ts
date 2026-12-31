import { defineConfirm, defineModal } from '@/features/modals';

export const EMOJI_MODAL_KEY = 'emoji-studio';

export const emojiModal = defineModal(
  () => import('@/features/server-settings/components/emoji/EmojiModal').then((module) => module.EmojiModal),
  { modalKey: EMOJI_MODAL_KEY },
);

export const discardEmoji = defineConfirm(({ onDiscard }: { onDiscard: () => void }) => ({
  title: 'Discard your emoji?',
  subtitle: 'You haven’t uploaded this emoji yet. If you exit now, all changes you’ve made will be lost.',
  confirmText: 'Discard',
  cancelText: 'Keep Editing',
  onConfirm: onDiscard,
}));
