import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';

/** What the user is told at the top of their profile. */
export type ProfileNoticeKind = 'widgetAdded' | 'widgetRemoved' | 'saveFailed' | 'somethingWentWrong';

interface ProfileNoticeState {
  notice: { kind: ProfileNoticeKind } | null;
}

const DURATION = 2000;

const store = createStore((): ProfileNoticeState => ({ notice: null }));

/** Shows it for two seconds. Another one takes its place. */
export const showProfileNotice = (kind: ProfileNoticeKind) => {
  const notice = { kind };

  store.setState({ notice });

  setTimeout(() => {
    if (store.getState().notice === notice) {
      store.setState({ notice: null });
    }
  }, DURATION);
};

export const useProfileNotice = () => useStore(store, ({ notice }) => notice);
