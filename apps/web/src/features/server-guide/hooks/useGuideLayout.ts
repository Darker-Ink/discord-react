import { usePanelWidth } from '@/features/threads/lib/panelWidth';
import { useResourcePanel } from '@/features/server-guide/lib/resourcePanel';
import { useWindowWidth } from '@/shared/hooks/useWindowSize';

/** In pixels. At this and below, the page has one column. */
const NARROW_WIDTH = 1300;

/** What the lists and the right column take, and what both columns need. */
const TAKEN_WIDTH = 375 + 240;
const COLUMNS_WIDTH = 1020;

/** What fits on the page. */
export const useGuideLayout = () => {
  const windowWidth = useWindowWidth();
  const panelWidth = usePanelWidth('guide');
  const hasPanel = useResourcePanel() !== null;
  const isNarrow = windowWidth <= NARROW_WIDTH;
  const isCrowded = hasPanel && windowWidth - TAKEN_WIDTH - panelWidth < COLUMNS_WIDTH;

  return { hasPanel, isNarrow, hasSidebar: !isNarrow && !isCrowded };
};
