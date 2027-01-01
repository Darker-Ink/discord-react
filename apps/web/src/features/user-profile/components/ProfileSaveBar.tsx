import { intl, t } from '@discord/i18n';
import { animated, useTransition } from '@react-spring/web';
import clsx from 'clsx';
import { AccessibilityAnnouncer, AccessibilityPreferencesContext, Button, Text } from 'discord-mana';
import { useContext, useEffect, useId } from 'react';
import type { useProfileChanges } from '@/features/user-profile/hooks/useProfileChanges';
import styles from './ProfileSaveBar.module.css';

interface ProfileSaveBarProps {
  changes: ReturnType<typeof useProfileChanges>;

  /** Stands out for a moment, because the user tried to leave. */
  isEmphasized: boolean;
}

/** Floats under the user's own profile while there's something to save. */
export const ProfileSaveBar = ({ changes, isEmphasized }: ProfileSaveBarProps) => {
  const labelId = useId();
  const { reducedMotion } = useContext(AccessibilityPreferencesContext);
  const { hasChanges, canSave, isSaving, save, discard } = changes;
  const outside = { opacity: 0, y: reducedMotion.enabled ? 0 : 80 };

  useEffect(() => {
    if (hasChanges) {
      AccessibilityAnnouncer.announce(intl.string(t.WIDGET_PENDING_CHANGES_ALERT));
    }
  }, [hasChanges]);

  const transitions = useTransition(hasChanges, { from: outside, enter: { opacity: 1, y: 0 }, leave: outside });

  return transitions(
    (style, isVisible) =>
      isVisible && (
        <animated.div style={style}>
          <footer
            data-keeps-badge-editor
            aria-labelledby={labelId}
            className={clsx(styles.bar, isEmphasized && styles.emphasized)}
          >
            <Text variant="body-sm/normal" color="none" id={labelId} className={styles.text}>
              {intl.string(t.WIDGET_PENDING_CHANGES_MESSAGE)}
            </Text>

            <div className={styles.actions}>
              <Button
                variant="secondary"
                size="sm"
                text={intl.string(t.RESET)}
                disabled={!hasChanges || isSaving}
                onClick={discard}
              />

              <Button
                variant="primary"
                size="sm"
                text={intl.string(t.SAVE)}
                loading={isSaving}
                disabled={!hasChanges || !canSave}
                onClick={() => void save()}
              />
            </div>
          </footer>
        </animated.div>
      ),
  );
};
