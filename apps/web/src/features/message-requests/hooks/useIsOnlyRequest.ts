import { useState } from 'react';

/** Whether there's one request and there weren't more since the page is open. Accepting it leads to the conversation. */
export const useIsOnlyRequest = (count: number) => {
  const [highest, setHighest] = useState(count);

  if (count > highest) {
    setHighest(count);
  }

  return count === 1 && highest <= 1;
};
