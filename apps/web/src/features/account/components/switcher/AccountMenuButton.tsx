import { useRef } from 'react';
import { IconButton, Menu, MenuItem, MoreHorizontalIcon, Popout } from 'discord-mana';

export const AccountMenuButton = ({ onLogOut }: { onLogOut: () => void }) => {
  const ref = useRef<HTMLButtonElement>(null);

  return (
    <Popout
      targetElementRef={ref}
      position="bottom"
      align="right"
      renderPopout={({ closePopout }) => (
        <Menu navId="manage-account" aria-label="Manage account" onClose={closePopout}>
          <MenuItem id="log-out" label="Log out" color="danger" action={onLogOut} />
        </Menu>
      )}
    >
      {(props) => (
        <IconButton
          {...props}
          buttonRef={ref}
          icon={MoreHorizontalIcon}
          variant="icon-only"
          aria-label="More Options"
        />
      )}
    </Popout>
  );
};
