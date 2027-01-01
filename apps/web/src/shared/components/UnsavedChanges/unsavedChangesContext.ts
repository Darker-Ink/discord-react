import { createContext } from 'react';

interface UnsavedChangesState {
  hasChanges: boolean;
  setHasChanges: (hasChanges: boolean) => void;

  /** The bar stands out for a moment, because the user tried to leave. */
  isEmphasized: boolean;
}

export const UnsavedChangesContext = createContext<UnsavedChangesState>({
  hasChanges: false,
  setHasChanges: () => {},
  isEmphasized: false,
});

UnsavedChangesContext.displayName = 'UnsavedChangesContext';
