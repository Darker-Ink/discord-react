import { intl, t } from '@discord/i18n';
import {
  Clickable,
  CustomColorPicker,
  getDarkness,
  int2hex,
  PencilIcon,
  Popout,
  Text,
  tokens,
  useToken,
} from 'discord-mana';
import { useRef } from 'react';
import styles from './ColorButton.module.css';

const LIGHTEST_FOR_WHITE = 0.25;

interface ColorButtonProps {
  color: number;
  suggestedColors: string[];
  onChange: (color: number) => void;

  /** Under the color. */
  label?: string;
}

/** Shows a color, and opens a picker for another one. */
export const ColorButton = ({ color, suggestedColors, onChange, label }: ColorButtonProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const hex = int2hex(color);
  const background = useToken(tokens.colors.BACKGROUND_BASE_LOW).hex();

  // Otherwise it couldn't be seen.
  const borderColor = hex === background ? tokens.colors.BACKGROUND_MOD_MUTED.css : hex;

  return (
    <div ref={ref} className={styles.container}>
      <Popout
        targetElementRef={ref}
        renderPopout={() => (
          <CustomColorPicker value={color} suggestedColors={suggestedColors} showEyeDropper onChange={onChange} />
        )}
      >
        {(popoutProps) => (
          <Clickable
            {...popoutProps}
            className={styles.color}
            style={{ backgroundColor: hex, borderColor }}
            aria-label={intl.string(t.USER_SETTINGS_PROFILE_COLOR_SELECT_COLOR)}
            focusProps={{ ringTarget: ref }}
          >
            <PencilIcon
              size="custom"
              width={14}
              height={14}
              className={styles.icon}
              color={getDarkness(color) > LIGHTEST_FOR_WHITE ? 'white' : tokens.unsafe_rawColors.PRIMARY_530.css}
            />
          </Clickable>
        )}
      </Popout>

      {label && (
        <Text variant="body-xs/normal" color="text-default" className={styles.label} aria-hidden>
          {label}
        </Text>
      )}
    </div>
  );
};
