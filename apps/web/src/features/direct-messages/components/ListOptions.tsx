import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Menu, MenuGroup, MenuItem, MoreHorizontalIcon, Popout } from 'discord-mana';
import { useRef } from 'react';
import { openCleanUpGroups } from '@/features/dms';
import { RowAction } from '@/shared/components/RowAction';

interface ListOptionsProps {
  className?: string;

  /** While the menu is open. */
  selectedClassName?: string;
}

/** What can be done with the whole list of direct messages. */
export const ListOptions = ({ className, selectedClassName }: ListOptionsProps) => {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <Popout
      targetElementRef={ref}
      position="bottom"
      align="left"
      spacing={8}
      renderPopout={({ closePopout }) => (
        <Menu
          navId="clean-up-inactive-gdms"
          aria-label={intl.string(t.CLEAN_UP_INACTIVE_GDMS_MORE_A11Y_LABEL)}
          onClose={closePopout}
          onSelect={undefined}
        >
          <MenuGroup>
            <MenuItem
              id="clean-up-inactive-gdms"
              label={intl.string(t.CLEAN_UP_INACTIVE_GDMS_MENU_ITEM)}
              action={() => void openCleanUpGroups()}
            />
          </MenuGroup>
        </Menu>
      )}
    >
      {({ onClick }, { isShown }) => (
        <RowAction
          buttonRef={ref}
          className={clsx(className, isShown && selectedClassName)}
          icon={MoreHorizontalIcon}
          label={intl.string(t.CLEAN_UP_INACTIVE_GDMS_MORE_TOOLTIP)}
          aria-haspopup="menu"
          aria-expanded={isShown}
          onClick={onClick}
        />
      )}
    </Popout>
  );
};
