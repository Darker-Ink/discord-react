import type { SavedCustomTheme } from '@discord-react/settings';
import { createStore } from 'zustand/vanilla';
import { applyCustomTheme, getEditableTheme } from './clientTheme';

interface ThemeEditorState {
  /** The theme being edited, which the whole client previews. Null while the editor is closed. */
  draft: SavedCustomTheme | null;
}

export const themeEditorStore = createStore<ThemeEditorState>(() => ({ draft: null }));

export const openThemeEditor = () => themeEditorStore.setState({ draft: getEditableTheme() });
export const closeThemeEditor = () => themeEditorStore.setState({ draft: null });

export const editTheme = (changes: Partial<SavedCustomTheme>) => {
  themeEditorStore.setState(({ draft }) => ({ draft: draft && { ...draft, ...changes } }));
};

export const applyDraft = () => {
  const { draft } = themeEditorStore.getState();

  if (draft) {
    applyCustomTheme(draft);
  }

  closeThemeEditor();
};
