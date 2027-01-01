import { getTextContent } from 'discord-mana';
import { useState } from 'react';
import { isFuzzyMatch } from '@/shared/lib/isFuzzyMatch';
import { getChildren } from '@/features/settings/lib/nodes/children';
import type { RootNode, SettingsNode } from '@/features/settings/lib/nodes/types';

const isSameSet = (a: ReadonlySet<string>, b: ReadonlySet<string>) => {
  return a.size === b.size && [...a].every((key) => b.has(key));
};

/**
 * The keys of the settings that show and fit the search.
 *
 * Something that fits brings everything in it and everything that it's in. This calls the hooks of every setting, which
 * is fine as long as a tree never changes: give a component that uses this a `key` for another tree.
 */
export const useShownKeys = (root: RootNode, query: string) => {
  const keys = new Set<string>();

  const visit = (node: SettingsNode, isParentHidden: boolean, isParentMatch: boolean): boolean => {
    const isHidden = !node.useIsShown() || isParentHidden;
    const title = node.useTitle();
    const texts = [...(node.getSearchTerms?.() ?? []), getTextContent(title) ?? ''];

    const isMatch =
      isParentMatch ||
      (node.kind === 'section' && node.isPinned === true) ||
      (!isHidden && (query === '' || texts.some((text) => isFuzzyMatch(query, text))));

    const hasMatch = getChildren(node).reduce((found, child) => visit(child, isHidden, isMatch) || found, false);

    if (!isHidden && (isMatch || hasMatch)) {
      keys.add(node.key);
    }

    return isMatch || hasMatch;
  };

  visit(root, false, false);

  // The same object until something changes, so that the tree isn't made again for nothing.
  const [shownKeys, setShownKeys] = useState<ReadonlySet<string>>(keys);

  if (!isSameSet(keys, shownKeys)) {
    setShownKeys(keys);

    return keys;
  }

  return shownKeys;
};
