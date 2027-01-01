import { intl, t } from '@discord-react/intl';
import { clsx } from 'clsx';
import {
  ButtonColors,
  ButtonLooks,
  ButtonSizes,
  FocusRingScope,
  LegacyButton,
  Tooltip,
  type ButtonColor,
} from 'discord-mana';
import { use, useRef, type ReactNode } from 'react';
import { UnsavedChangesContext } from './unsavedChangesContext';
import styles from './UnsavedChangesBar.module.css';

interface UnsavedChangesBarProps {
  message?: ReactNode;
  errorMessage?: ReactNode;
  isSaving?: boolean;
  isSaveDisabled?: boolean;
  saveLabel?: string;
  saveColor?: ButtonColor;
  saveTooltip?: string;
  resetLabel?: string;
  onSave?: () => void;
  onReset?: () => void;
}

/** "Careful — you have unsaved changes!" */
export const UnsavedChangesBar = ({
  message,
  errorMessage,
  isSaving,
  isSaveDisabled,
  saveLabel,
  saveColor = ButtonColors.GREEN,
  saveTooltip,
  resetLabel,
  onSave,
  onReset,
}: UnsavedChangesBarProps) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const { isEmphasized } = use(UnsavedChangesContext);

  return (
    <div className={clsx(styles.bar, isEmphasized && styles.emphasized)}>
      <div ref={contentRef} className={styles.content}>
        <FocusRingScope containerRef={contentRef}>
          <div className={styles.message}>{errorMessage ?? message ?? intl.string(t.SETTINGS_NOTICE_MESSAGE)}</div>

          <div className={styles.actions}>
            {onReset && (
              <LegacyButton
                className={styles.reset}
                size={ButtonSizes.SMALL}
                color={ButtonColors.PRIMARY}
                look={ButtonLooks.LINK}
                onClick={onReset}
              >
                {resetLabel ?? intl.string(t.RESET)}
              </LegacyButton>
            )}

            {onSave && (
              <Tooltip text={saveTooltip}>
                <LegacyButton
                  size={ButtonSizes.SMALL}
                  color={saveColor}
                  submitting={isSaving}
                  disabled={isSaveDisabled}
                  onClick={onSave}
                >
                  {saveLabel ?? intl.string(t.SAVE_CHANGES)}
                </LegacyButton>
              </Tooltip>
            )}
          </div>
        </FocusRingScope>
      </div>
    </div>
  );
};
