import type { Message } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Emoji, MenuGroup, MenuItem, MenuSeparator, ViewReactionIcon, type HoverBarEmoji } from 'discord-mana';
import styles from '@/features/messages/components/MessageMenu.module.css';
import { react, toReactionEmoji } from './messageActions';
import { ReactionLocation } from './reactionLocations';
import { openReactionPicker } from './reactionPickerStore';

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
          dontCloseOnActionIfHoldingShiftKey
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
          action={() => void react(message, reaction, { location: ReactionLocation.Menu })}
        />
      );
    })}
  </MenuGroup>
);

/** What opens next to "Add Reaction" in the menu: more of them, and all emojis. */
export const renderMoreReactions = (message: Message, emojis: HoverBarEmoji[]) => (
  <>
    <MenuGroup>
      {emojis.map((emoji) => {
        const reaction = toReactionEmoji(emoji);

        return (
          <MenuItem
            key={reaction.id ?? reaction.name}
            id={`more-${reaction.id ?? reaction.name}`}
            label={`:${emoji.name}:`}
            icon={() => (
              <Emoji
                className={styles.emoji}
                emojiId={reaction.id}
                emojiName={reaction.name}
                animated={reaction.animated}
                size="reaction"
              />
            )}
            dontCloseOnActionIfHoldingShiftKey
            action={() => void react(message, reaction, { location: ReactionLocation.Menu })}
          />
        );
      })}
    </MenuGroup>

    <MenuSeparator />

    <MenuItem
      id="other-reactions"
      label={intl.string(t.VIEW_MORE)}
      icon={ViewReactionIcon}
      action={() => openReactionPicker(message.id)}
    />
  </>
);
