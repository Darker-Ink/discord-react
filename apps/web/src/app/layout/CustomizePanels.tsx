import { useStore } from 'zustand';
import { AppIconPanel } from '@/features/app-icons';
import { ColorThemesPanel, ThemeEditor } from '@/features/themes';
import { customizePanelStore, type CustomizePanel as PanelName } from '@/shared/lib/customizePanel';
import type { ComponentType } from 'react';

const PANELS: Record<PanelName, ComponentType> = {
  'color-themes': ColorThemesPanel,
  'custom-theme': ThemeEditor,
  'app-icon': AppIconPanel,
};

/** At the end of the app, while its look is being changed. */
export const CustomizePanels = ({ className }: { className?: string }) => {
  const { panel } = useStore(customizePanelStore);
  const Panel = panel && PANELS[panel];

  return (
    Panel && (
      <div className={className}>
        <Panel />
      </div>
    )
  );
};
