import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { CirclePlusIcon, Clickable, HiddenVisually, IconButton, RetryIcon, Tooltip, TrashIcon } from 'discord-mana';
import { useId, useRef, useState, type ReactNode, type RefObject } from 'react';
import type { ClearAction } from '@/features/profile-editor/lib/clearField';
import styles from './EditTile.module.css';

interface TileFrameProps {
  label: string;
  isWide?: boolean;
  isDisabled?: boolean;
  isHighlighted?: boolean;
  hasError?: boolean;
  clear?: ClearAction;
  children: ReactNode;
}

/** The box of something in the panel, with a button to take it off. */
export const TileFrame = ({
  label,
  isWide = false,
  isDisabled = false,
  isHighlighted = false,
  hasError = false,
  clear,
  children,
}: TileFrameProps) => (
  <fieldset
    className={clsx(
      styles.tile,
      isWide && styles.wide,
      isDisabled && styles.disabled,
      isHighlighted && styles.highlighted,
      hasError && styles.invalid,
    )}
  >
    <HiddenVisually tag="legend">{label}</HiddenVisually>
    {children}

    {clear && !isDisabled && (
      <div className={clsx(styles.clear, clear.isReset && styles.reset)}>
        <Tooltip text={intl.string(clear.isReset ? t.USER_PROFILE_EDITING_RESET_TO_DEFAULT : t.REMOVE)} ariaHidden>
          <IconButton
            aria-label={clear.label}
            icon={clear.isReset ? RetryIcon : TrashIcon}
            variant="overlay-secondary"
            size="sm"
            onClick={clear.onClick}
          />
        </Tooltip>
      </div>
    )}
  </fieldset>
);

interface EditTileProps extends Omit<TileFrameProps, 'children' | 'hasError' | 'isHighlighted'> {
  /** What pressing it does. */
  actionLabel: string;

  onClick: () => void;

  /** What it has now, for screen readers. */
  value: string;

  hint?: string;
  errorId?: string;

  /** Darkens when it's pointed at. */
  hasShade?: boolean;

  /** There's nothing yet. */
  isEmpty?: boolean;

  buttonRef?: RefObject<HTMLDivElement | null>;
  children: (isHighlighted: boolean) => ReactNode;
  'aria-haspopup'?: 'dialog';
  'aria-expanded'?: boolean;
}

/** Shows one of the styles, and opens what changes it. */
export const EditTile = ({
  actionLabel,
  onClick,
  value,
  hint,
  errorId,
  hasShade = false,
  isEmpty = false,
  isDisabled = false,
  clear,
  buttonRef,
  children,
  'aria-haspopup': ariaHasPopup = 'dialog',
  'aria-expanded': ariaExpanded,
  ...frame
}: EditTileProps) => {
  const ownRef = useRef<HTMLDivElement>(null);
  const ref = buttonRef ?? ownRef;
  const valueId = useId();
  const hintId = useId();
  const [isHovered, setHovered] = useState(false);
  const [isFocused, setFocused] = useState(false);
  const isHighlighted = (isHovered || isFocused) && !isDisabled;

  const clearAndStay = clear && {
    ...clear,

    onClick: () => {
      clear.onClick();
      ref.current?.focus();
    },
  };

  return (
    <div
      className={styles.events}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      <TileFrame
        {...frame}
        isDisabled={isDisabled}
        isHighlighted={isHighlighted}
        hasError={errorId !== undefined}
        clear={clearAndStay}
      >
        <div className={styles.inner}>
          <HiddenVisually id={valueId}>
            {intl.formatToPlainString(t.USER_PROFILE_EDITING_FIELD_CURRENT_VALUE_A11Y_LABEL, { value })}
          </HiddenVisually>

          {hint && <HiddenVisually id={hintId}>{hint}</HiddenVisually>}
          <div className={styles.content}>{children(isHighlighted)}</div>

          <Clickable
            innerRef={ref}
            className={styles.button}
            aria-label={actionLabel}
            aria-describedby={[valueId, hint && hintId, errorId].filter(Boolean).join(' ')}
            aria-errormessage={errorId}
            aria-invalid={errorId ? true : undefined}
            aria-disabled={isDisabled}
            aria-haspopup={ariaHasPopup}
            aria-expanded={ariaExpanded}
            tabIndex={isDisabled ? -1 : 0}
            onClick={isDisabled ? undefined : onClick}
          />

          {hasShade && !isDisabled && <div className={styles.shade} />}

          {isEmpty && (
            <div className={styles.plus}>
              <CirclePlusIcon size="md" colorClass={styles.plusFill} secondaryColorClass={styles.plusSign} />
            </div>
          )}
        </div>
      </TileFrame>
    </div>
  );
};
