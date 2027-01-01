import type { SpellingResult } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Menu, MenuGroup, MenuItem } from 'discord-mana';
import type { PageTarget } from '@/features/page-menus/lib/getPageTarget';
import { renderImageItems } from '@/features/page-menus/lib/renderImageItems';
import { renderLinkItems } from '@/features/page-menus/lib/renderLinkItems';
import { renderSearchItem } from '@/features/page-menus/lib/renderSearchItem';
import { useDeveloperMode } from '@/shared/hooks/useDeveloperMode';
import { FieldMenu } from './FieldMenu';

export interface PageMenuProps {
  target: PageTarget;

  /** The selected text. */
  selection: string;

  /** Only for text fields. */
  result: SpellingResult;

  onClose: () => void;
}

/** The menu for what has none of its own. Only in the desktop app. */
export const PageMenu = ({ target, selection, result, onClose }: PageMenuProps) => {
  const isDeveloper = useDeveloperMode();

  switch (target.kind) {
    case 'field':
      return (
        <FieldMenu
          field={target.element}
          isComposer={target.isComposer}
          selection={selection}
          result={result}
          onClose={onClose}
        />
      );

    case 'image':
      return (
        <Menu
          navId="image-context"
          aria-label={intl.string(t.IMAGE_ACTIONS_MENU_LABEL)}
          onClose={onClose}
          onSelect={undefined}
        >
          <MenuGroup>{renderImageItems(target.src)}</MenuGroup>
          <MenuGroup>{renderLinkItems(target.src, { isDeveloper })}</MenuGroup>
        </Menu>
      );

    case 'link':
      return (
        <Menu
          navId="image-context"
          aria-label={intl.string(t.IMAGE_ACTIONS_MENU_LABEL)}
          onClose={onClose}
          onSelect={undefined}
        >
          <MenuGroup>{renderLinkItems(target.href, { label: target.label, isDeveloper })}</MenuGroup>
        </Menu>
      );

    case 'text':
      return (
        <Menu
          navId="text-context"
          aria-label={intl.string(t.TEXT_ACTIONS_MENU_LABEL)}
          onClose={onClose}
          onSelect={undefined}
        >
          <MenuGroup>{renderSearchItem(selection)}</MenuGroup>

          <MenuGroup>
            <MenuItem
              id="copy"
              label={intl.string(t.COPY)}
              action={() => void navigator.clipboard.writeText(selection)}
            />
          </MenuGroup>
        </Menu>
      );
  }
};
