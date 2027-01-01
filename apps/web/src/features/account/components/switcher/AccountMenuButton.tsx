import { intl, t } from '@discord-react/intl';
import { IconButton, Menu, MenuItem, MoreHorizontalIcon } from 'discord-mana';
import { useContextMenu } from '@/shared/hooks/useContextMenu';

export const AccountMenuButton = ({ onLogOut }: { onLogOut: () => void }) => {
  const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => (
    <Menu navId="manage-account" aria-label={intl.string(t.SWITCH_ACCOUNTS_MANAGE_ACCOUNT)} onClose={onClose}>
      <MenuItem id="log-out" label={intl.string(t.SWITCH_ACCOUNTS_REMOVE_ACCOUNT)} color="danger" action={onLogOut} />
    </Menu>
  ));

  return (
    <>
      <IconButton
        icon={MoreHorizontalIcon}
        variant="icon-only"
        aria-label={intl.string(t.MORE_OPTIONS)}
        onClick={openContextMenu}
      />

      {contextMenu}
    </>
  );
};
