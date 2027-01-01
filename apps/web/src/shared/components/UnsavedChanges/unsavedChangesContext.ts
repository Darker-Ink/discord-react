import { createContext } from 'react';

interface UnsavedChangesState {
  hasChanges: boolean;
  setHasChanges: (hasChanges: boolean) => void;

  /** Runs it, or says that there are changes. */
  tryToLeave: (leave: () => void) => void;

  /** The bar stands out for a moment, because the user tried to leave. */
  isEmphasized: boolean;
}

export const UnsavedChangesContext = createContext<UnsavedChangesState>({
  hasChanges: false,
  setHasChanges: () => {},
  tryToLeave: (leave) => leave(),
  isEmphasized: false,
});

UnsavedChangesContext.displayName = 'UnsavedChangesContext';
