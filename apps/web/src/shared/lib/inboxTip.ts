import { AccessibilityAnnouncer } from 'discord-mana';
import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';

const DURATION = 5000;

export interface InboxTip {
  text: string;
  icon: 'clock' | 'bookmark';
}

/** The last tip stays while it fades out. */
const store = createStore<{ tip: InboxTip | null; isVisible: boolean }>(() => ({ tip: null, isVisible: false }));

let timeout: ReturnType<typeof setTimeout>;

/** Says something at the inbox button for a moment, about what's found in there from now on. */
export const showInboxTip = (tip: InboxTip) => {
  clearTimeout(timeout);

  store.setState({ tip, isVisible: true });
  AccessibilityAnnouncer.announce(tip.text, 'polite');

  timeout = setTimeout(() => store.setState({ isVisible: false }), DURATION);
};

export const useInboxTip = () => useStore(store);
