import type { Message } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import clsx from 'clsx';
import { Clickable, Popout, ReactionIcon, Tooltip } from 'discord-mana';
import { useRef } from 'react';
import styles from './AddReactionButton.module.css';
import { ReactionPicker } from './ReactionPicker';

/** After the reactions of a message. */
export const AddReactionButton = ({ message }: { message: Message }) => {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <Popout
      targetElementRef={ref}
      position="left"
      align="bottom"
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
            className={clsx(styles.button, isShown && styles.open)}
          >
            <ReactionIcon className={styles.icon} color="currentColor" />
          </Clickable>
        </Tooltip>
      )}
    </Popout>
  );
};
