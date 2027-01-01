import type { CategoryNode, NestedPageNode, PageNode, SettingsNode } from './types';

/** The settings in a setting. A row that opens a page has that page in it. */
export const getChildren = (node: SettingsNode): SettingsNode[] => {
  if (node.kind === 'nestedPage') {
    return [node.page];
  }

  return 'items' in node ? node.items : [];
};

export const hasChildren = (node: SettingsNode) => node.kind === 'nestedPage' || 'items' in node;

export const withChildren = (node: SettingsNode, children: SettingsNode[]): SettingsNode => {
  if (node.kind === 'nestedPage') {
    return { ...node, page: children[0] as PageNode } satisfies NestedPageNode;
  }

  return { ...node, items: children } as SettingsNode;
};

/** Whether the sidebar lists the category under its page. */
export const isInSidebar = (node: SettingsNode): node is CategoryNode => {
  return node.kind === 'category' && (node.hasTitle || node.sidebarTitle !== undefined);
};
