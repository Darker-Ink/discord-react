import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { MenuGroup, MenuItem } from 'discord-mana';
import type { MovePlace } from './channelMoves';

interface MoveItemOptions {
  channel: Channel;

  /** The ones that it can go to. */
  categories: Channel[];

  /** There are others that it can go before or after. */
  hasSiblings: boolean;

  isFirst: boolean;
  isLast: boolean;
  onMove: (place: MovePlace, parentId?: string | null) => void;
}

/** The menu item that moves a channel to another category, or to an end of its own. */
export const renderMoveItem = ({ channel, categories, hasSiblings, isFirst, isLast, onMove }: MoveItemOptions) => {
  if (categories.length === 0 && !hasSiblings) {
    return null;
  }

  return (
    <MenuItem id="move" label={intl.string(t.MOVE_TO_MENU)}>
      <MenuGroup>
        {categories.length > 0 && (
          <MenuItem id="move-category" label={intl.string(t.MOVE_TO_CATEGORY)}>
            <MenuGroup>
              <MenuItem
                id="move-uncategorized"
                label={intl.string(t.UNCATEGORIZED)}
                disabled={!channel.parent_id}
                action={() => onMove('last', null)}
              />
            </MenuGroup>

            <MenuGroup>
              {categories.map(({ id, name }) => (
                <MenuItem
                  key={id}
                  id={`move-${id}`}
                  label={name ?? ''}
                  disabled={id === channel.parent_id}
                  action={() => onMove('last', id)}
                />
              ))}
            </MenuGroup>
          </MenuItem>
        )}
      </MenuGroup>

      <MenuGroup>
        {hasSiblings && (
          <MenuItem
            id="move-first"
            label={intl.string(channel.parent_id ? t.MOVE_TO_CATEGORY_FIRST : t.MOVE_TO_LIST_FIRST)}
            disabled={isFirst}
            action={() => onMove('first')}
          />
        )}

        {hasSiblings && (
          <MenuItem
            id="move-last"
            label={intl.string(channel.parent_id ? t.MOVE_TO_CATEGORY_LAST : t.MOVE_TO_LIST_LAST)}
            disabled={isLast}
            action={() => onMove('last')}
          />
        )}
      </MenuGroup>
    </MenuItem>
  );
};
