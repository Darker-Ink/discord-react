import { isInSidebar } from '@/features/settings/lib/nodes/children';
import type { Directory, Place } from '@/features/settings/lib/nodes/directory';
import { findFirstSetting, findSetting, findSidebarPage } from './attributes';
import {
  followPage,
  getPageNode,
  holdSidebar,
  scrollPageIntoView,
  scrollPageTo,
  scrollSidebarIntoView,
} from './scrollers';
import { forgetPosition, savePosition, windowStore } from './windowStore';

export interface NavigateOptions {
  /** Only within a page when it's left out. */
  isPageAnimated?: boolean;

  isSidebarAnimated?: boolean;
  block?: 'start' | 'nearest';
}

interface WindowControls {
  directory: Directory;
  prefersReducedMotion: boolean;

  /** Runs it unless there are unsaved changes, and ends a search that doesn't have the setting. */
  leave: (key: string, go: () => void) => void;

  close: () => void;
}

let controls: WindowControls | null = null;

const accordionListeners = new Map<string, () => void>();

/** Connects `navigate` to the window that's open. */
export const setWindowControls = (next: WindowControls | null) => {
  controls = next;
};

/** Closes the window, unless there are unsaved changes. */
export const requestClose = () => controls?.close();

const waitForAccordion = (key: string) =>
  new Promise<void>((resolve) => {
    if (windowStore.getState().accordionToOpen === key) {
      accordionListeners.set(key, resolve);
    } else {
      resolve();
    }
  });

/** For an accordion that was asked to open and has its full height now. */
export const reportAccordionOpen = (key: string) => {
  if (windowStore.getState().accordionToOpen === key) {
    windowStore.setState({ accordionToOpen: undefined });
    accordionListeners.get(key)?.();
    accordionListeners.delete(key);
  }
};

/** What to mark in the sidebar. A category that isn't listed there counts to the one before it. */
const getSidebarCategory = ({ page, category, opener }: Place): string | undefined => {
  if (opener) {
    return getSidebarCategory(opener.place);
  }

  const items = page?.items ?? [];
  const index = category ? items.findIndex(({ key }) => key === category.key) : -1;
  const listed = items.filter(isInSidebar);
  const before = items.slice(0, index + 1).filter(isInSidebar);

  return (before.at(-1) ?? listed[0])?.key;
};

const showSetting = async (key: string, { mainPage, accordion }: Place, options: Required<NavigateOptions>) => {
  if (accordion) {
    await waitForAccordion(accordion.key);
  }

  const setting = findSetting(key);

  if (!setting) {
    followPage();
  }

  const sidebarPage = mainPage && findSidebarPage(mainPage.key);

  await Promise.all([
    setting && scrollPageIntoView(setting, { isAnimated: options.isPageAnimated, block: options.block }),
    sidebarPage && scrollSidebarIntoView(sidebarPage, options.isSidebarAnimated),
  ]);
};

/** Opens the page of a setting and scrolls to it. Does nothing for one that doesn't show. */
export const navigate = (key: string, options: NavigateOptions = {}) => {
  const target = controls?.directory.get(key);
  const page = target?.place.page;

  if (!controls || !target || !page) {
    return;
  }

  const { directory, prefersReducedMotion, leave } = controls;
  const { place, node } = target;
  const before = windowStore.getState();
  const placeBefore = before.page ? directory.get(before.page)?.place : undefined;
  const isSamePage = page.key === before.page;
  const isOpeningPage = node.kind === 'page';

  const go = async () => {
    const isSameMainPage = placeBefore?.mainPage?.key === place.mainPage?.key;

    if (!isSameMainPage) {
      windowStore.setState({ positions: new Map() });
    } else if (before.page && !isSamePage && !placeBefore?.opener) {
      savePosition(before.page, { category: before.category, scrollTop: getPageNode()?.scrollTop ?? 0 });
    }

    const position = isOpeningPage ? windowStore.getState().positions.get(page.key) : undefined;

    if (isOpeningPage) {
      followPage();
    } else {
      holdSidebar();
    }

    windowStore.setState({
      page: page.key,
      category: position?.category ?? getSidebarCategory(place),
      accordionToOpen: place.accordion?.key,
    });

    const isPageAnimated = (options.isPageAnimated ?? isSamePage) && !prefersReducedMotion;
    const isSidebarAnimated = (options.isSidebarAnimated ?? false) && !prefersReducedMotion;

    if (position) {
      await scrollPageTo(position.scrollTop);
      forgetPosition(page.key);
    } else {
      // The page has to be there first.
      await new Promise((resolve) => setTimeout(resolve));
      await showSetting(key, place, { isPageAnimated, isSidebarAnimated, block: options.block ?? 'start' });
    }

    (findSetting(key) ?? findFirstSetting())?.focus({ preventScroll: true });

    if (!isPageAnimated && node.kind !== 'category' && !isOpeningPage) {
      windowStore.setState({ flashing: key });
    }
  };

  if (isSamePage) {
    void go();
  } else {
    leave(key, () => void go());
  }
};
