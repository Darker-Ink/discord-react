import { intl, t } from '@discord/i18n';
import { Badge, Button, Dialog, Divider, hasAnyModalOpen, NitroWheelIcon, Text } from 'discord-mana';
import { useEffect, useId, useRef } from 'react';
import { openSettings } from '@/features/settings';
import type { CustomTypist } from '@/features/typing-indicator/lib/pinnedTypist';
import { useNitroFeature } from '@/shared/hooks/useNitroFeature';
import { TypingPreview } from './TypingPreview';
import styles from './TypingStylePopout.module.css';

interface TypingStylePopoutProps {
  typist: CustomTypist;
  closePopout: () => void;
}

/** Someone's typing indicator, a bit larger. */
export const TypingStylePopout = ({ typist: { name, style }, closePopout }: TypingStylePopoutProps) => {
  const titleId = useId();
  const ref = useRef<HTMLDivElement>(null);
  const canMakeOwn = useNitroFeature('typingIndicator');

  // The line that it belongs to stays where it is while the messages scroll, so the popout wouldn't know.
  useEffect(() => {
    const closeOnScroll = ({ target }: Event) => {
      if (!hasAnyModalOpen() && !ref.current?.contains(target as Node)) {
        closePopout();
      }
    };

    const options = { capture: true, passive: true };

    document.addEventListener('wheel', closeOnScroll, options);
    document.addEventListener('touchmove', closeOnScroll, options);

    return () => {
      document.removeEventListener('wheel', closeOnScroll, options);
      document.removeEventListener('touchmove', closeOnScroll, options);
    };
  }, [closePopout]);

  const makeOwn = () => {
    closePopout();
    openSettings('appearance_typing_indicator_category');
  };

  return (
    <Dialog ref={ref} className={styles.popout} aria-labelledby={titleId}>
      <div className={styles.preview}>
        <TypingPreview style={style} name={name} size="medium" />
      </div>

      <div className={styles.footer}>
        <Divider />

        <div className={styles.titleRow}>
          <span className={styles.mark}>
            <NitroWheelIcon size="xs" color="var(--icon-default)" />
          </span>

          <Text id={titleId} className={styles.title} variant="body-xs/medium" color="text-default">
            {intl.formatToPlainString(t.CUSTOM_TYPING_INDICATOR_POPOUT_TITLE, { username: name })}
          </Text>

          <span className={styles.mark}>
            <Badge type="beta" variant="primary" />
          </span>
        </div>

        {canMakeOwn && (
          <Button
            variant="secondary"
            size="sm"
            fullWidth
            autoFocus
            text={intl.string(t.CUSTOM_TYPING_INDICATOR_POPOUT_MAKE_YOUR_OWN)}
            onClick={makeOwn}
          />
        )}
      </div>
    </Dialog>
  );
};
