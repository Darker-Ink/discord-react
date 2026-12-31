import type { SavedCustomTheme } from '@discord-react/settings';
import { Button, CloseButton, DiceRive, ScrollerThin, Stack, Text, createRandomTheme, tokens } from 'discord-mana';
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

const DICE = {
  type: 'rive',
  asset: DiceRive,
  riveProps: { dataBinding: { fill: tokens.colors.ICON_STRONG } },
} as const;

export const ThemeEditorPanel = ({ draft }: ThemeEditorPanelProps) => {
  const { theme, colors, gradientAngle, baseMix } = draft;
  const saved = getEditableTheme();
  const isChanged = JSON.stringify(draft) !== JSON.stringify(saved);

  return (
    <aside aria-label="Custom theme" className={styles.panel}>
      <ScrollerThin className={styles.scroller}>
        <div className={styles.content}>
          <header className={styles.header}>
            <Text variant="body-md/semibold">Customize your theme</Text>
            <CloseButton size="sm" onClick={closeThemeEditor} />
          </header>

          <EditorSection title="Appearance">
            <BaseThemeToggle value={theme} onChange={(next) => editTheme({ theme: next })} />
          </EditorSection>

          <EditorSection title="Colors">
            <ThemeColors colors={colors} onChange={(next) => editTheme({ colors: next })} />
          </EditorSection>

          <EditorSection title="Controls">
            {colors.length > 1 && (
              <ThemeSlider
                label="Gradient Direction"
                unit="°"
                value={gradientAngle}
                max={360}
                snapTo={STRAIGHT_ANGLES}
                onChange={(angle) => editTheme({ gradientAngle: angle })}
              />
            )}

            <ThemeSlider
              label="Color Intensity"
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
              icon={DICE}
              text="Surprise Me!"
              onClick={() => editTheme(createRandomTheme())}
            />

            <Button
              variant="secondary"
              fullWidth
              text="Reset"
              disabled={!isChanged}
              onClick={() => editTheme(getEditableTheme())}
            />
          </Stack>
        </div>
      </ScrollerThin>

      <footer className={styles.footer}>
        <Button variant="secondary" fullWidth text="Cancel" onClick={closeThemeEditor} />
        <Button fullWidth text="Apply" onClick={applyDraft} />
      </footer>
    </aside>
  );
};
