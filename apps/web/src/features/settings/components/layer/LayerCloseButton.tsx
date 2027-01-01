import { intl, t } from '@discord/i18n';
import { Clickable, FocusRingScope, Text, XSmallIcon } from 'discord-mana';
import { useRef } from 'react';
import styles from './LayerCloseButton.module.css';

/** The same in every language. */
const KEY = 'ESC';

export const LayerCloseButton = ({ onClose }: { onClose: () => void }) => {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <div ref={ref} className={styles.container}>
      <FocusRingScope containerRef={ref}>
        <div className={styles.fixed}>
          <Clickable className={styles.button} aria-label={intl.string(t.CLOSE)} onClick={onClose}>
            <XSmallIcon size="sm" color="currentColor" aria-hidden />
          </Clickable>

          <Text variant="body-xs/semibold" color="none" className={styles.key} aria-hidden>
            {KEY}
          </Text>
        </div>
      </FocusRingScope>
    </div>
  );
};
