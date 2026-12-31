import { useStore } from 'zustand';
import { themeEditorStore } from '@/features/themes/lib/themeEditor';
import { ThemeEditorPanel } from './ThemeEditorPanel';

/** The panel to make a custom theme in, while it's open. */
export const ThemeEditor = () => {
  const draft = useStore(themeEditorStore, (state) => state.draft);

  return draft && <ThemeEditorPanel draft={draft} />;
};
