import type { AdvancedScrollerHandle } from 'discord-mana';
import { STICKY_HEADER_ATTRIBUTE } from './attributes';

const PAGE_PADDING = 16;
const SIDEBAR_PADDING = 12;

interface ScrollOptions {
  isAnimated: boolean;
  block: 'start' | 'nearest';
}

const scrollers: Record<'page' | 'sidebar', AdvancedScrollerHandle | null> = { page: null, sidebar: null };

/** While the window scrolls by itself, the sidebar doesn't follow what's on screen. */
let isFollowing = true;

let stopWaiting: (() => void) | undefined;

const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

export const setPageScroller = (scroller: AdvancedScrollerHandle | null) => {
  scrollers.page = scroller;
};

export const setSidebarScroller = (scroller: AdvancedScrollerHandle | null) => {
  scrollers.sidebar = scroller;
};

export const getPageNode = () => scrollers.page?.getScrollerNode() ?? null;

export const isSidebarFollowing = () => isFollowing;

export const followPage = () => {
  isFollowing = true;
};

/** For while a page opens at one of its settings. What's on screen first isn't what the user asked for. */
export const holdSidebar = () => {
  isFollowing = false;
};

/** Stops the sidebar from following until the user scrolls again. */
const pauseFollowing = async (scroll: () => Promise<void>) => {
  stopWaiting?.();
  isFollowing = false;

  await scroll();

  const node = getPageNode();

  node?.addEventListener('scroll', followPage, { once: true });
  stopWaiting = () => node?.removeEventListener('scroll', followPage);
};

const scrollIntoView = (
  scroller: AdvancedScrollerHandle | null,
  node: HTMLElement,
  { isAnimated, block }: ScrollOptions,
  padding: number,
) =>
  new Promise<void>((resolve) => {
    if (!scroller) {
      resolve();

      return;
    }

    scroller.scrollIntoViewNode({
      node,
      animate: isAnimated,
      shouldScrollToStart: block === 'start',
      padding,
      callback: () => void nextFrame().then(resolve),
    });
  });

export const scrollPageTo = async (top: number) => {
  await nextFrame();

  await pauseFollowing(
    () =>
      new Promise((resolve) => {
        if (scrollers.page) {
          scrollers.page.scrollTo({ to: top, callback: () => void nextFrame().then(resolve) });
        } else {
          resolve();
        }
      }),
  );
};

/** What sticks to the top of the page covers what's under it. */
const getCoveredHeight = (page: HTMLElement) => {
  const header = page.querySelector(`[${STICKY_HEADER_ATTRIBUTE}]`);

  return header ? Math.max(0, header.getBoundingClientRect().bottom - page.getBoundingClientRect().top) : 0;
};

export const scrollPageIntoView = async (node: HTMLElement, options: ScrollOptions) => {
  const page = getPageNode();

  if (page) {
    await pauseFollowing(() => scrollIntoView(scrollers.page, node, options, PAGE_PADDING + getCoveredHeight(page)));
  }
};

export const scrollSidebarIntoView = (node: HTMLElement, isAnimated: boolean) => {
  return scrollIntoView(scrollers.sidebar, node, { isAnimated, block: 'nearest' }, SIDEBAR_PADDING);
};

export const resetScrollers = () => {
  stopWaiting?.();
  stopWaiting = undefined;
  isFollowing = true;
};
