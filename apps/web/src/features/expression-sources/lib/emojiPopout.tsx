import type { MessageActions } from 'discord-mana';
import { EmojiPopout } from '@/features/expression-sources/components/EmojiPopout';

/** What emojis open, for everything that reads `MessageActionsContext`. */
export const EMOJI_POPOUT = {
  renderEmojiPopout: (target) => <EmojiPopout {...target} />,
} satisfies Pick<MessageActions, 'renderEmojiPopout'>;
