/** The search field of the open channel. */
const FIELD = '[role="search"] input, [role="search"] [role="combobox"]';

export const focusSearch = () => document.querySelector<HTMLElement>(FIELD)?.focus();

/** For the channel that's about to open. */
export const focusSearchNext = () => setTimeout(focusSearch);
