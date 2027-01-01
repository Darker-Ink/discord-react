import { createStore } from 'zustand/vanilla';

interface PagePosition {
  category: string | undefined;
  scrollTop: number;
}

interface WindowState {
  /** The key of the page that's open. */
  page: string | undefined;

  /** The one that's marked in the sidebar. */
  category: string | undefined;

  query: string;

  /** An accordion that has to open before the window can scroll to something in it. */
  accordionToOpen: string | undefined;

  /** The setting that lights up, because the user was brought to it. */
  flashing: string | undefined;

  /** Where pages were when one nested in them opened. */
  positions: ReadonlyMap<string, PagePosition>;
}

const INITIAL_STATE: WindowState = {
  page: undefined,
  category: undefined,
  query: '',
  accordionToOpen: undefined,
  flashing: undefined,
  positions: new Map(),
};

/** What the settings window shows. There's only one window, so only one of these. */
export const windowStore = createStore<WindowState>(() => INITIAL_STATE);

export const resetWindow = () => windowStore.setState(INITIAL_STATE);

export const savePosition = (page: string, position: PagePosition) => {
  const { positions } = windowStore.getState();

  windowStore.setState({ positions: new Map(positions).set(page, position) });
};

export const forgetPosition = (page: string) => {
  const positions = new Map(windowStore.getState().positions);

  positions.delete(page);
  windowStore.setState({ positions });
};
