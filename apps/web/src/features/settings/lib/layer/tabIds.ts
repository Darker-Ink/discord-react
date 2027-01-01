/** Connects a page with its item in the sidebar, for screen readers. */
export const getTabIds = (key: string) => ({ tab: `${key}-tab-label`, panel: `${key}-tab` });
