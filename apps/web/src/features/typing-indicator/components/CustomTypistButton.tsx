import { intl } from '@discord/i18n';
import { Clickable, Popout } from 'discord-mana';
import { useEffect, useRef, type ReactNode } from 'react';
import { pinTypist, unpinTypist, type CustomTypist } from '@/features/typing-indicator/lib/pinnedTypist';
import { getTypingMessage } from '@/features/typing-indicator/lib/typingStyle';
import styles from './CustomTypistButton.module.css';
import { TypingStylePopout } from './TypingStylePopout';

interface CustomTypistButtonProps {
  channelId: string;
  typist: CustomTypist;

  /** What the line shows. */
  children: ReactNode;
}

/** Shows more of someone's typing indicator. */
export const CustomTypistButton = ({ channelId, typist, children }: CustomTypistButtonProps) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => unpinTypist, [channelId]);

  return (
    <Popout
      targetElementRef={ref}
      animation={Popout.Animation.FADE}
      scrollBehavior="close"
      position="top"
      align="left"
      autoInvert
      nudgeAlignIntoViewport
      ignoreModalClicks
      onRequestOpen={() => pinTypist({ channelId, typist })}
      onRequestClose={unpinTypist}
      renderPopout={({ closePopout }) => <TypingStylePopout typist={typist} closePopout={() => closePopout()} />}
    >
      {(trigger) => (
        <Clickable
          {...trigger}
          innerRef={ref}
          className={styles.button}
          aria-label={intl.formatToPlainString(getTypingMessage(typist.style), { name: typist.name })}
          aria-haspopup="dialog"
        >
          {children}
        </Clickable>
      )}
    </Popout>
  );
};
