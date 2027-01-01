import type { SavedCustomTheme } from '@discord/settings';
import { createStore } from 'zustand/vanilla';
import { closeSettings, openSettings } from '@/features/settings';
import { closeCustomizePanel, customizePanelStore, openCustomizePanel } from '@/shared/lib/customizePanel';
import { applyCustomTheme, getEditableTheme } from './clientTheme';

interface ThemePreviewState {
  /** The custom theme in the editor. */
  draft: SavedCustomTheme | null;

  /** A color theme that the account can't keep. */
  presetId: number | null;
}

/** What the whole client shows in place of the saved theme. */
export const themePreviewStore = createStore<ThemePreviewState>(() => ({ draft: null, presetId: null }));

export const resetThemePreview = () => themePreviewStore.setState({ draft: null, presetId: null });

export const previewColorTheme = (presetId: number) => themePreviewStore.setState({ draft: null, presetId });

export const openThemeEditor = () => {
  themePreviewStore.setState({ draft: getEditableTheme(), presetId: null });
  openCustomizePanel('custom-theme');
  closeSettings();
};

export const editTheme = (changes: Partial<SavedCustomTheme>) => {
  themePreviewStore.setState(({ draft }) => ({ draft: draft && { ...draft, ...changes } }));
};

export const closeThemePanel = () => {
  resetThemePreview();
  closeCustomizePanel();
};

/** Without closing the settings, the app under them couldn't be seen. */
export const openColorThemesPanel = () => {
  openCustomizePanel('color-themes');
  closeSettings();
};

/** Back to where the editor was opened. */
export const leaveThemeEditor = () => {
  const { openedFrom } = customizePanelStore.getState();

  resetThemePreview();

  if (openedFrom) {
    openCustomizePanel(openedFrom);
  } else {
    closeCustomizePanel();
    openSettings('appearance_theme_category');
  }
};

export const applyDraft = () => {
  const { draft } = themePreviewStore.getState();

  if (draft) {
    applyCustomTheme(draft);
  }

  closeThemePanel();
};
