import { intl, t } from '@discord-react/intl';
import { defineConfirm, defineModal } from '@/features/modals';

export const EMOJI_MODAL_KEY = 'emoji-studio';

export const emojiModal = defineModal(
  () => import('@/features/server-settings/components/emoji/EmojiModal').then((module) => module.EmojiModal),
  { modalKey: EMOJI_MODAL_KEY },
);

export const discardEmoji = defineConfirm(({ onDiscard }: { onDiscard: () => void }) => ({
  title: intl.string(t.EMOJI_STUDIO_DISCARD_CHANGES),
  subtitle: intl.string(t.EMOJI_STUDIO_DISCARD_CHANGES_DESCRIPTION),
  confirmText: intl.string(t.EMOJI_STUDIO_DISCARD_CHANGES_CONFIRM),
  cancelText: intl.string(t.EMOJI_STUDIO_DISCARD_CHANGES_CANCEL),
  onConfirm: onDiscard,
}));
