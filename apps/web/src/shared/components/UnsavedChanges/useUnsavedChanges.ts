import { useCallback, useMemo, useState } from 'react';
import { useEmphasis } from '@/shared/hooks/useEmphasis';
import { useShake } from './useShake';

/** Keeps the user from leaving while there are changes that aren't saved. Give `context` to `UnsavedChangesContext`. */
export const useUnsavedChanges = () => {
  const [hasChanges, setHasChangesState] = useState(false);
  const [isEmphasized, emphasize] = useEmphasis();
  const { ref, shake, calm } = useShake();

  const setHasChanges = useCallback(
    (next: boolean) => {
      setHasChangesState(next);
      calm();
    },
    [calm],
  );

  /** Runs it, or shakes the window when there are changes. */
  const tryToLeave = useCallback(
    (leave: () => void) => {
      if (hasChanges) {
        shake();
        emphasize();
      } else {
        leave();
      }
    },
    [hasChanges, shake, emphasize],
  );

  const context = useMemo(
    () => ({ hasChanges, setHasChanges, tryToLeave, isEmphasized }),
    [hasChanges, setHasChanges, tryToLeave, isEmphasized],
  );

  return { ref, tryToLeave, context };
};
