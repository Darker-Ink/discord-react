import { intl, t } from '@discord/i18n';
import {
  Clickable,
  CustomColorPicker,
  getContrastRatio,
  HiddenVisually,
  int2hex,
  Popout,
  useProfileThemeColors,
} from 'discord-mana';
import { clsx } from 'clsx';
import { useId, useRef } from 'react';
import { getFieldState } from '@/features/profile-editor/lib/fieldState';
import { useAvatarColors } from '@/features/profile-form/hooks/useAvatarColors';
import { getShownAvatarURL, getShownProfile } from '@/features/profile-form/lib/shownProfile';
import { TileFrame } from './EditTile';
import type { TileProps } from './tileProps';
import styles from './ThemeColorsTile.module.css';

const WHITE = 0xffffff;
const AVATAR_SIZE = 80;

/** What's lighter is hard to see next to the white ring around it. */
const LOWEST_CONTRAST = 3;

interface SwatchProps {
  color: number;
  label: string;

  /** For screen readers: the color that it is now. */
  description: string;

  suggestedColors: string[];
  isDisabled: boolean;
  onChange: (color: number) => void;
}

const Swatch = ({ color, label, description, suggestedColors, isDisabled, onChange }: SwatchProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const descriptionId = useId();

  return (
    <Popout
      targetElementRef={ref}
      renderPopout={() => (
        <CustomColorPicker value={color} suggestedColors={suggestedColors} showEyeDropper onChange={onChange} />
      )}
    >
      {({ onClick, ...popoutProps }) => (
        <Clickable
          {...popoutProps}
          innerRef={ref}
          className={styles.swatch}
          aria-label={label}
          aria-describedby={descriptionId}
          aria-disabled={isDisabled}
          tabIndex={isDisabled ? -1 : 0}
          onClick={isDisabled ? undefined : onClick}
        >
          <HiddenVisually id={descriptionId}>{description}</HiddenVisually>

          <div className={styles.outer}>
            <div
              className={clsx(styles.inner, getContrastRatio(color, WHITE) < LOWEST_CONTRAST && styles.light)}
              style={{ backgroundColor: int2hex(color) }}
            />
          </div>
        </Clickable>
      )}
    </Popout>
  );
};

/** From the color at the top of the profile to the one at its bottom. */
export const ThemeColorsTile = ({ form, isDisabled = false }: TileProps) => {
  const { own } = getFieldState(form, 'themeColors');
  const suggestedColors = useAvatarColors(form);

  const { primaryColor, secondaryColor } = useProfileThemeColors({
    displayProfile: getShownProfile(form).displayProfile,
    avatarSrc: getShownAvatarURL(form, AVATAR_SIZE),
    isPreview: true,
  });

  if (primaryColor === null || secondaryColor === null) {
    return null;
  }

  const change = (colors: [number, number]) => form.change({ themeColors: colors });

  return (
    <TileFrame
      label={intl.string(t.USER_SETTINGS_PROFILE_THEME)}
      isDisabled={isDisabled}
      clear={
        form.guildId !== null && own
          ? {
              isReset: true,
              label: intl.string(t.USER_SETTINGS_RESET_PROFILE_THEME),
              onClick: () => form.change({ themeColors: null }),
            }
          : undefined
      }
    >
      <div
        className={styles.gradient}
        style={{ background: `linear-gradient(to bottom, ${int2hex(primaryColor)}, ${int2hex(secondaryColor)})` }}
      >
        <Swatch
          color={primaryColor}
          label={intl.string(t.USER_PROFILE_EDITING_CHANGE_PRIMARY_THEME_COLOR_BUTTON)}
          description={intl.formatToPlainString(t.USER_SETTINGS_PROFILE_COLOR_PRIMARY_BUTTON_A11Y_LABEL, {
            colorHex: int2hex(primaryColor),
          })}
          suggestedColors={suggestedColors}
          isDisabled={isDisabled}
          onChange={(color) => color !== own?.[0] && change([color, secondaryColor])}
        />

        <Swatch
          color={secondaryColor}
          label={intl.string(t.USER_PROFILE_EDITING_CHANGE_SECONDARY_THEME_COLOR_BUTTON)}
          description={intl.formatToPlainString(t.USER_SETTINGS_PROFILE_COLOR_ACCENT_BUTTON_A11Y_LABEL, {
            colorHex: int2hex(secondaryColor),
          })}
          suggestedColors={suggestedColors}
          isDisabled={isDisabled}
          onChange={(color) => color !== own?.[1] && change([primaryColor, color])}
        />
      </div>
    </TileFrame>
  );
};
