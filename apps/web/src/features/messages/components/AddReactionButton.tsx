import type { Message } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Clickable, Popout, ReactionIcon, Tooltip } from 'discord-mana';
import { useRef } from 'react';
import styles from './AddReactionButton.module.css';
import { ReactionPicker } from './ReactionPicker';

interface AddReactionButtonProps {
  message: Message;

  /** Where the picker opens. */
  position?: 'left' | 'right';

  className?: string;

  /** After the icon. */
  text?: string;
}

/** After the reactions of a message. */
export const AddReactionButton = ({
  message,
  position = 'left',
  className = styles.button,
  text,
}: AddReactionButtonProps) => {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <Popout
      targetElementRef={ref}
      position={position}
      align={position === 'left' ? 'bottom' : 'top'}
      animation={Popout.Animation.FADE}
      clickTrap
      renderPopout={({ closePopout }) => <ReactionPicker message={message} onClose={closePopout} />}
    >
      {(props, { isShown }) => (
        <Tooltip text={intl.string(t.ADD_REACTION)} asContainer>
          <Clickable
            {...props}
            innerRef={ref}
            aria-label={intl.string(t.ADD_REACTION)}
            className={clsx(className, isShown && styles.open)}
          >
            <ReactionIcon className={styles.icon} color="currentColor" />
            {text}
          </Clickable>
        </Tooltip>
      )}
    </Popout>
  );
};
