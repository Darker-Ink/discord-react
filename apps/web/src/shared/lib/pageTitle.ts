import { createStore } from 'zustand/vanilla';
import { APP_NAME } from './project';

export interface PageTitle {
  /** The server, or the page when it isn't in one. */
  location?: string;

  /** What's open in there, like a channel. */
  subsection?: string;
}

interface PageTitleState {
  /** What the app is called. */
  name: string;

  /** The newest comes first. What it doesn't have is taken from the ones under it. */
  titles: PageTitle[];

  /** -1 when there's something unread without mentions. */
  badge: number;
}

const pageTitleStore = createStore<PageTitleState>(() => ({ name: APP_NAME, titles: [], badge: 0 }));

const getPrefix = (badge: number) => {
  if (badge === 0) {
    return '';
  }

  return badge < 0 ? '• ' : `(${badge}) `;
};

const getTitle = ({ name, titles, badge }: PageTitleState) => {
  const location = titles.find((title) => title.location)?.location;
  const subsection = titles.find((title) => title.subsection)?.subsection;

  // The window of the desktop app has its name somewhere else, and its icon has the badge.
  const start = window.desktop ? undefined : name;

  return getPrefix(badge) + [start, subsection, location].filter(Boolean).join(' | ');
};

pageTitleStore.subscribe((state) => {
  document.title = getTitle(state);
});

/** Returns a function that takes the title away again. */
export const addPageTitle = (title: PageTitle) => {
  pageTitleStore.setState(({ titles }) => ({ titles: [title, ...titles] }));

  return () => pageTitleStore.setState(({ titles }) => ({ titles: titles.filter((other) => other !== title) }));
};

export const setTitleName = (name: string) => pageTitleStore.setState({ name });

export const setTitleBadge = (badge: number) => pageTitleStore.setState({ badge });
