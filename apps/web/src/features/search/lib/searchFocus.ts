interface FocusOptions {
  /** Starts with `in:` and the channel that's open. */
  fillsChannel?: boolean;
}

type FocusField = (options: FocusOptions) => void;

/** The field of the open channel. */
let field: FocusField | null = null;

/** Returns a function for when the field is gone. */
export const registerSearchField = (focusField: FocusField) => {
  field = focusField;

  return () => {
    if (field === focusField) {
      field = null;
    }
  };
};

export const focusSearch = (options: FocusOptions = {}) => field?.(options);

/** For the channel that's about to open. */
export const focusSearchNext = () => setTimeout(focusSearch);
