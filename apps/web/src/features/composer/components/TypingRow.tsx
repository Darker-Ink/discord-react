import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { HiddenVisually, LoadingDots } from 'discord-mana';
import { useTextFit } from '@/features/composer/hooks/useTextFit';
import { useTypingLine } from '@/features/composer/hooks/useTypingLine';
import { CustomTypistButton, getTypingMessage, hasOwnEmojis, TypingEmojis } from '@/features/typing-indicator';
import { SlowModeStatus } from './SlowModeStatus';
import styles from './TypingRow.module.css';

const renderTypingText = ([a, b, c, ...others]: string[]) => {
  if (others.length > 0) {
    return intl.format(t.SEVERAL_USERS_TYPING_STRONG, {});
  }

  if (c) {
    return intl.format(t.THREE_USERS_TYPING, { a, b, c });
  }

  return b ? intl.format(t.TWO_USERS_TYPING, { a, b }) : intl.format(t.ONE_USER_TYPING, { a });
};

interface TypingRowProps {
  channel: Channel;

  /** See `SlowModeStatus`. */
  isSlowModeEmphasized: boolean;
}

/** Who's typing and the slow mode, above the input. */
export const TypingRow = ({ channel, isSlowModeEmphasized }: TypingRowProps) => {
  const { names, customTypist } = useTypingLine(channel);
  const { roomRef, textRef, fits } = useTextFit();

  const style = customTypist?.style;
  const hasEmojis = style !== undefined && hasOwnEmojis(style);
  const isTyping = names.length > 0;

  const renderText = () => {
    if (!isTyping) {
      return null;
    }

    return style ? intl.format(getTypingMessage(style), { name: names[0] }) : renderTypingText(names);
  };

  const text = renderText();

  const line = isTyping && (
    <>
      {hasEmojis ? (
        <TypingEmojis style={style} className={styles.emojis} />
      ) : (
        <LoadingDots className={styles.dots} dotRadius={3.5} themed />
      )}

      <span className={styles.text} aria-hidden>
        {fits || style || names.length > 3 ? text : intl.format(t.MULTIPLE_USERS_TYPING_STRONG, {})}
      </span>
    </>
  );

  return (
    <div className={styles.row}>
      <div ref={roomRef} className={clsx(styles.who, hasEmojis && styles.withEmojis)}>
        {customTypist ? (
          <CustomTypistButton channelId={channel.id} typist={customTypist}>
            {line}
          </CustomTypistButton>
        ) : (
          line
        )}

        {/* To know how long the whole text is. */}
        <span ref={textRef} className={clsx(styles.text, styles.measured)} aria-hidden>
          {text}
        </span>
      </div>

      <SlowModeStatus channel={channel} isEmphasized={isSlowModeEmphasized} />

      <HiddenVisually>
        <span aria-live="polite" aria-atomic>
          {text}
        </span>
      </HiddenVisually>
    </div>
  );
};
