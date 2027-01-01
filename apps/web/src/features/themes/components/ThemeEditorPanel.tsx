import { intl, t } from '@discord-react/intl';
import type { SavedCustomTheme } from '@discord-react/settings';
import { Button, CloseButton, DiceIcon, ScrollerThin, Stack, Text, createRandomTheme } from 'discord-mana';
import { getEditableTheme } from '@/features/themes/lib/clientTheme';
import { applyDraft, closeThemeEditor, editTheme } from '@/features/themes/lib/themeEditor';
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
  const saved = getEditableTheme();
  const isChanged = JSON.stringify(draft) !== JSON.stringify(saved);

  return (
    <aside aria-label={intl.string(t.CUSTOM_THEME_EDITOR_HEADER)} className={styles.panel}>
      <ScrollerThin className={styles.scroller}>
        <div className={styles.content}>
          <header className={styles.header}>
            <Text variant="body-md/semibold">{intl.string(t.CUSTOM_THEME_EDITOR_HEADER)}</Text>
            <CloseButton size="sm" onClick={closeThemeEditor} />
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
        <Button variant="secondary" fullWidth text={intl.string(t.BACK)} onClick={closeThemeEditor} />
        <Button fullWidth text={intl.string(t.APPLY)} onClick={applyDraft} />
      </footer>
    </aside>
  );
};
