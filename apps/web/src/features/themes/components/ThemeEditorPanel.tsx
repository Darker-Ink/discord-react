import { intl, t } from '@discord/i18n';
import type { SavedCustomTheme } from '@discord/settings';
import { Button, CloseButton, DiceIcon, ScrollerThin, Stack, Text, createRandomTheme } from 'discord-mana';
import { useStore } from 'zustand';
import { useCanUseColorThemes } from '@/features/themes/hooks/useCanUseColorThemes';
import { getEditableTheme } from '@/features/themes/lib/clientTheme';
import { applyDraft, closeThemePanel, editTheme, leaveThemeEditor } from '@/features/themes/lib/themePreview';
import { customizePanelStore } from '@/shared/lib/customizePanel';
import { BaseThemeToggle } from './BaseThemeToggle';
import { EditorSection } from './EditorSection';
import { ThemeColors } from './ThemeColors';
import { ThemeSlider } from './ThemeSlider';
import styles from './ThemeEditorPanel.module.css';

interface ThemeEditorPanelProps {
  draft: SavedCustomTheme;
}

const STRAIGHT_ANGLES = [90, 180, 270];

export const ThemeEditorPanel = ({ draft }: ThemeEditorPanelProps) => {
  const { theme, colors, gradientAngle, baseMix } = draft;
  const { openedFrom } = useStore(customizePanelStore);
  const isLocked = !useCanUseColorThemes();
  const saved = getEditableTheme();
  const isChanged = JSON.stringify(draft) !== JSON.stringify(saved);

  return (
    <aside aria-label={intl.string(t.CUSTOM_THEME_EDITOR_HEADER)} className={styles.panel}>
      <ScrollerThin className={styles.scroller}>
        <div className={styles.content}>
          <header className={styles.header}>
            <Text variant="body-md/semibold">{intl.string(t.CUSTOM_THEME_EDITOR_HEADER)}</Text>
            <CloseButton size="sm" onClick={closeThemePanel} />
          </header>

          <EditorSection title={intl.string(t.CUSTOM_THEME_APPEARANCE_SECTION)}>
            <BaseThemeToggle value={theme} onChange={(next) => editTheme({ theme: next })} />
          </EditorSection>

          <EditorSection title={intl.string(t.CUSTOM_THEME_COLORS_SECTION)}>
            <ThemeColors colors={colors} onChange={(next) => editTheme({ colors: next })} />
          </EditorSection>

          <EditorSection title={intl.string(t.CUSTOM_THEME_CONTROLS_SECTION)}>
            {colors.length > 1 && (
              <ThemeSlider
                label={intl.string(t.CUSTOM_THEME_EDITOR_GRADIENT_DIRECTION)}
                unit="°"
                value={gradientAngle}
                max={360}
                snapTo={STRAIGHT_ANGLES}
                onChange={(angle) => editTheme({ gradientAngle: angle })}
              />
            )}

            <ThemeSlider
              label={intl.string(t.CUSTOM_THEME_EDITOR_COLOR_INTENSITY)}
              unit="%"
              value={baseMix}
              max={100}
              onChange={(intensity) => editTheme({ baseMix: intensity })}
            />
          </EditorSection>

          <Stack gap={8}>
            <Button
              variant="secondary"
              fullWidth
              icon={DiceIcon}
              text={intl.string(t.CUSTOM_THEME_SURPRISE_ME)}
              onClick={() => editTheme(createRandomTheme())}
            />

            <Button
              variant="secondary"
              fullWidth
              text={intl.string(t.RESET)}
              disabled={!isChanged}
              onClick={() => editTheme(getEditableTheme())}
            />
          </Stack>
        </div>
      </ScrollerThin>

      <footer className={styles.footer}>
        <Button
          variant="secondary"
          fullWidth
          text={intl.string(openedFrom ? t.BACK : t.CLIENT_THEMES_EDITOR_RETURN_TO_SETTINGS)}
          onClick={leaveThemeEditor}
        />

        {!isLocked && <Button fullWidth text={intl.string(t.APPLY)} onClick={applyDraft} />}
      </footer>
    </aside>
  );
};
