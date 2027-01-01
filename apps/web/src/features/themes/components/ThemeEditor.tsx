import { useStore } from 'zustand';
import { themePreviewStore } from '@/features/themes/lib/themePreview';
import { ThemeEditorPanel } from './ThemeEditorPanel';

export const ThemeEditor = () => {
  const draft = useStore(themePreviewStore, (state) => state.draft);

  return draft && <ThemeEditorPanel draft={draft} />;
};
