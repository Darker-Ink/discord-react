/** What the window finds its parts with. */
export const SETTING_ATTRIBUTE = 'data-setting';
export const SIDEBAR_PAGE_ATTRIBUTE = 'data-settings-sidebar-page';
export const CATEGORY_ATTRIBUTE = 'data-settings-category';
export const PAGE_END_ATTRIBUTE = 'data-settings-page-end';
export const STICKY_HEADER_ATTRIBUTE = 'data-settings-sticky-header';

const find = (attribute: string, key: string) => {
  return document.querySelector<HTMLElement>(`[${attribute}="${CSS.escape(key)}"]`);
};

export const findSetting = (key: string) => find(SETTING_ATTRIBUTE, key);

export const findFirstSetting = () => document.querySelector<HTMLElement>(`[${SETTING_ATTRIBUTE}]`);

export const findSidebarPage = (key: string) => find(SIDEBAR_PAGE_ATTRIBUTE, key);
