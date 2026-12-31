import type { Message } from '@discord-react/core';
import { isBlockedOrIgnored } from '@discord-react/core';
import { Emoji, getUnicodeEmojiBySurrogates, ReactionType, Text, type MessageReaction } from 'discord-mana';
import { useMessageContext } from '@/features/messages/hooks/useMessageContext';
import { useReactors } from '@/features/messages/hooks/useReactors';
import { formatReactors } from '@/features/messages/lib/formatReactors';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { getDisplayName } from '@/shared/lib/names';
import styles from './ReactorsTooltip.module.css';

interface ReactorsTooltipProps {
  message: Message;
  reaction: MessageReaction;
}

const getEmojiName = ({ id, name }: MessageReaction['emoji']) => {
  return `:${(id ? name : getUnicodeEmojiBySurrogates(name ?? '')?.names[0]) ?? name}:`;
};

/** Who reacted with an emoji. */
export const ReactorsTooltip = ({ message, reaction }: ReactorsTooltipProps) => {
  const { guildId } = useMessageContext();
  const reactors = useReactors(message, reaction);
  const members = useClientStore('members', (state) => state.members[guildId ?? '']);
  const relationships = useClientStore('relationships', (state) => state);

  const { emoji, type, count, burstCount } = reaction;

  const names = reactors
    ?.filter(({ id }) => !isBlockedOrIgnored(relationships, id))
    .map((user) => getDisplayName(user, members?.[user.id]));

  return (
    <div className={styles.tooltip}>
      <div className={styles.reactors}>
        <Emoji
          className={styles.emoji}
          emojiId={emoji.id}
          emojiName={emoji.name}
          animated={emoji.animated}
          size="jumbo"
          shouldAnimate
        />

        <Text variant="body-sm/normal" className={styles.text}>
          {names
            ? formatReactors(names, type === ReactionType.BURST ? burstCount : count, getEmojiName(emoji))
            : getEmojiName(emoji)}
        </Text>
      </div>
    </div>
  );
};
