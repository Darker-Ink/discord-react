import { showToast } from 'discord-mana';
import { useEffect, useEffectEvent } from 'react';

/** Says what went wrong, unless `onError` takes care of it. */
export const useErrorToast = (error: string | undefined, onError?: (error: string | undefined) => void) => {
  const report = useEffectEvent(() => {
    if (onError) {
      onError(error);
    } else if (error) {
      showToast({ text: error, variant: 'critical' });
    }
  });

  useEffect(() => report(), [error]);
};
