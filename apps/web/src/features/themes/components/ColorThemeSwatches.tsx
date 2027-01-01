import { intl, t } from '@discord/i18n';
import { COLOR_THEMES, EASTER_EGG_THEME, HiddenVisually, type ColorTheme } from 'discord-mana';
import { useId } from 'react';
import { useEasterEgg } from '@/features/themes/hooks/useEasterEgg';
import { useShownThemes } from '@/features/themes/hooks/useShownThemes';
import { applyColorTheme } from '@/features/themes/lib/clientTheme';
import { openThemeEditor, previewColorTheme } from '@/features/themes/lib/themePreview';
import { SwatchGroup } from '@/shared/components/Swatches';
import { ColorThemeSwatch } from './ColorThemeSwatch';
import styles from './ColorThemeSwatches.module.css';
import { CustomThemeSwatch } from './CustomThemeSwatch';

interface ColorThemeSwatchesProps {
  size?: number;
  isInSettings?: boolean;

  /** One that the account can't keep shows until the panel closes. */
  onPreview?: () => void;
}

export const ColorThemeSwatches = ({ size, isInSettings = false, onPreview }: ColorThemeSwatchesProps) => {
  const { isLocked, hasCustomTheme, colorThemeId, hasEasterEgg } = useShownThemes();
  const easterEgg = useEasterEgg();
  const hintId = useId();
  const hasFoundEasterEgg = !isInSettings && easterEgg.found;

  const select = (colorTheme: ColorTheme) => {
    if (isLocked) {
      previewColorTheme(colorTheme.id);
      onPreview?.();
    } else {
      applyColorTheme(colorTheme);
    }
  };

  const describedBy = isInSettings && isLocked ? hintId : undefined;

  return (
    <SwatchGroup label={intl.string(t.USER_SETTINGS_APPEARANCE_GRADIENT_THEME_TITLE_REFRESH)} size={size}>
      {isInSettings && (
        <HiddenVisually id={hintId}>
          {intl.string(t.CLIENT_THEMES_PREVIEW_SWATCH_CONTEXT_CHANGE_DESCRIPTION)}
        </HiddenVisually>
      )}

      <CustomThemeSwatch
        selected={hasCustomTheme}
        describedBy={isInSettings ? hintId : undefined}
        onSelect={openThemeEditor}
      />

      {COLOR_THEMES.map((colorTheme, index) => (
        <ColorThemeSwatch
          key={colorTheme.id}
          colorTheme={colorTheme}
          selected={colorThemeId === colorTheme.id}
          describedBy={describedBy}
          onSelect={() => {
            select(colorTheme);
            easterEgg.onTry(index);
          }}
        />
      ))}

      {(hasFoundEasterEgg || hasEasterEgg) && (
        <ColorThemeSwatch
          colorTheme={EASTER_EGG_THEME}
          selected={hasEasterEgg}
          describedBy={describedBy}
          className={styles.easterEgg}
          onSelect={() => select(EASTER_EGG_THEME)}
        />
      )}
    </SwatchGroup>
  );
};
