import { Menu, MenuItem } from 'discord-mana';
import { openCreateServer } from '@/features/guilds';

/** For a right click on "Add a Server". */
export const AddServerMenu = ({ onClose }: { onClose: () => void }) => (
  <Menu navId="add-server-menu" aria-label="Server Actions" onClose={onClose} onSelect={onClose}>
    <MenuItem id="join" label="Join a server" action={() => void openCreateServer('join')} />
    <MenuItem id="create" label="Create a server" action={() => void openCreateServer()} />
  </Menu>
);
