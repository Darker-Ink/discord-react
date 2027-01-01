import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { Clickable, EyeDropperIcon, getContrastRatio, int2hex, Popout, Tooltip, useListItem } from 'discord-mana';
import { useId, useRef, useState, type ReactNode } from 'react';
import { ColorStripes } from './ColorList';
import listStyles from './ColorList.module.css';
import styles from './DropperSwatch.module.css';

/** What the dropper needs to be seen on a color. */
const MIN_CONTRAST = 3;

const getWorstContrast = (colors: readonly number[], background: number) => {
  return Math.min(...colors.map((color) => getContrastRatio(color, background)));
};

interface DropperSwatchProps {
  colors: readonly number[];

  /** The colors are the user's own. Otherwise it's an empty one. */
  isCustom: boolean;

  renderPicker: (close: () => void) => ReactNode;
}

/** Opens a picker to mix a color. */
export const DropperSwatch = ({ colors, isCustom, renderPicker }: DropperSwatchProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const descriptionId = useId();
  const listItemProps = useListItem('custom');
  const [isOpen, setIsOpen] = useState(false);
  const label = intl.string(t.CUSTOM_COLOR);
  const isSelected = isCustom && !isOpen;
  const onWhite = getWorstContrast(colors, 0xffffff);
  const onBlack = getWorstContrast(colors, 0);

  // A few colors can be both light and dark. Then neither can be seen on all of them, and it gets a circle behind it.
  const needsCircle = isCustom && Math.max(onWhite, onBlack) < MIN_CONTRAST;
  const isDark = isCustom && (needsCircle || onBlack >= onWhite);

  return (
    <Popout
      targetElementRef={ref}
      position="top"
      align="left"
      shouldShow={isOpen}
      onRequestOpen={() => setIsOpen(true)}
      onRequestClose={() => setIsOpen(false)}
      renderPopout={() => renderPicker(() => setIsOpen(false))}
    >
      {(popoutProps) => (
        <Tooltip text={label} position="top" aria-hidden>
          <div
            {...popoutProps}
            ref={ref}
            className={clsx(listStyles.swatch, isSelected && listStyles.selected, !isCustom && styles.empty)}
          >
            <span className={listStyles.fill}>{isCustom && <ColorStripes colors={colors} />}</span>

            <Clickable
              {...listItemProps}
              role="option"
              aria-label={label}
              aria-selected={isSelected}
              aria-describedby={isSelected ? descriptionId : undefined}
              className={styles.button}
            >
              <EyeDropperIcon
                size="custom"
                width={14}
                height={14}
                color="currentColor"
                className={clsx(styles.dropper, isDark && styles.dark, needsCircle && styles.onCircle)}
              />
            </Clickable>

            {isSelected && (
              <span id={descriptionId} hidden>
                {intl.formatToPlainString(t.CUSTOM_COLOR_ARIA_LABEL, { color: colors.map(int2hex).join(', ') })}
              </span>
            )}
          </div>
        </Tooltip>
      )}
    </Popout>
  );
};
