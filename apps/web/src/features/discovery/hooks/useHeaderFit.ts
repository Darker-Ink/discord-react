import { useState } from 'react';

/** Without enough room for the tabs, it's a button. Pressing that puts it over the tabs. */
export type SearchBoxState = 'inline' | 'button' | 'floating';

const MIN_ROOM = 20;

/** What the box needs over what the button does, and a bit so that it doesn't go back and forth. */
const ROOM_FOR_BOX = { button: 236, floating: 284 };

/** Makes room for the tabs in the header, from how much there is next to them. */
export const useHeaderFit = (text: string) => {
  const [state, setState] = useState<SearchBoxState>('inline');
  const isEmpty = text.trim() === '';

  return {
    state,

    onRoomChange: (room: number) => {
      if (state === 'inline') {
        if (Math.round(room) < MIN_ROOM) {
          setState(isEmpty ? 'button' : 'floating');
        }
      } else if (Math.round(room) > ROOM_FOR_BOX[state]) {
        setState('inline');
      }
    },

    open: () => setState('floating'),

    onBlur: () => {
      if (state === 'floating' && isEmpty) {
        setState('button');
      }
    },
  };
};
