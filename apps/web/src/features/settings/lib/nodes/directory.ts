import { getChildren, hasChildren, withChildren } from './children';
import type { AccordionNode, CategoryNode, NestedPageNode, PageNode, RootNode, SettingsNode } from './types';

/** What a setting is in. */
export interface Place {
  /** The page in the sidebar. */
  mainPage?: PageNode;

  /** The page that shows it, which is the same unless that one is nested. */
  page?: PageNode;

  /** The row that opens the nested page, and where that is. */
  opener?: { node: NestedPageNode; place: Place };

  category?: CategoryNode;
  accordion?: AccordionNode;
}

export interface DirectoryEntry {
  node: SettingsNode;
  place: Place;
}

/** Finds settings by their key. */
export type Directory = ReadonlyMap<string, DirectoryEntry>;

const enter = (node: SettingsNode, place: Place): Place => {
  switch (node.kind) {
    case 'page':
      return place.opener
        ? { mainPage: place.mainPage, opener: place.opener, page: node }
        : { mainPage: node, page: node };

    case 'nestedPage':
      return { ...place, opener: { node, place } };

    case 'category':
      return { ...place, category: node };

    case 'accordion':
      return { ...place, accordion: node };

    default:
      return place;
  }
};

const staysWhenEmpty = (node: SettingsNode) => {
  return (node.kind === 'category' && node.staysWhenEmpty) || (node.kind === 'page' && node.onSelect !== undefined);
};

/** The tree with only the settings in `keys`, and a directory of them. Groups without any settings left are gone too. */
export const filterTree = (root: RootNode, keys: ReadonlySet<string>) => {
  const directory = new Map<string, DirectoryEntry>();

  const filter = (node: SettingsNode, parentPlace: Place): SettingsNode | null => {
    if (!keys.has(node.key)) {
      return null;
    }

    const place = enter(node, parentPlace);

    // A row that opens a page is on the page that it's in, not on the one it opens.
    const ownPlace = node.kind === 'nestedPage' ? parentPlace : place;

    if (!hasChildren(node)) {
      directory.set(node.key, { node, place: ownPlace });

      return node;
    }

    const children = getChildren(node).flatMap((child) => filter(child, place) ?? []);

    if (children.length === 0 && !staysWhenEmpty(node)) {
      return null;
    }

    const filtered = withChildren(node, children);

    directory.set(node.key, { node: filtered, place: ownPlace });

    return filtered;
  };

  const filtered = filter(root, {}) as RootNode | null;

  return { root: filtered ?? { ...root, items: [] }, directory: directory as Directory };
};

/** The page and the ones before it, for the title at the top. */
export const getPagePath = ({ page, opener }: Place): PageNode[] => {
  return page ? [...(opener ? getPagePath(opener.place) : []), page] : [];
};
