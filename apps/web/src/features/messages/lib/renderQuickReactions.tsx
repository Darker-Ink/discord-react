import type { Message } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Emoji, MenuGroup, MenuItem, type HoverBarEmoji } from 'discord-mana';
import styles from '@/features/messages/components/MessageMenu.module.css';
import { toggleReaction, toReactionEmoji } from './messageActions';
import { ReactionLocation } from './reactionLocations';

/** The row of emojis at the top of a message's menu. */
export const renderQuickReactions = (message: Message, emojis: HoverBarEmoji[]) => (
  <MenuGroup className={styles.quickReactions}>
    {emojis.map((emoji) => {
      const reaction = toReactionEmoji(emoji);

      return (
        <MenuItem
          key={reaction.id ?? reaction.name}
          id={`quick-${reaction.id ?? reaction.name}`}
          keepItemStyles={false}
          render={({ isFocused }) => (
            <div
              className={clsx(styles.reaction, isFocused && styles.focused)}
              aria-label={intl.formatToPlainString(t.ADD_REACTION_NAMED, { emojiName: emoji.name })}
            >
              <Emoji
                className={styles.emoji}
                emojiId={reaction.id}
                emojiName={reaction.name}
                animated={reaction.animated}
                size="reaction"
              />
            </div>
          )}
          action={() => toggleReaction(message, reaction, { location: ReactionLocation.Menu })}
        />
      );
    })}
  </MenuGroup>
);
