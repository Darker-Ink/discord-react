import { useStore } from 'zustand';
import { themeEditorStore } from '@/features/themes/lib/themeEditor';
import { ThemeEditorPanel } from './ThemeEditorPanel';

export const ThemeEditor = () => {
  const draft = useStore(themeEditorStore, (state) => state.draft);

  return draft && <ThemeEditorPanel draft={draft} />;
};
