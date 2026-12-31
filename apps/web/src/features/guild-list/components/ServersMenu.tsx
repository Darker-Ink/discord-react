import { Menu, MenuItem } from 'discord-mana';
import { openCreateServer } from '@/features/guilds';

/** For a right click next to the servers. */
export const ServersMenu = ({ onClose }: { onClose: () => void }) => (
  <Menu navId="servers-menu" aria-label="Server Settings" onClose={onClose} onSelect={onClose}>
    <MenuItem id="join" label="Join a Server" action={() => void openCreateServer('join')} />
    <MenuItem id="create" label="Create Server" action={() => void openCreateServer()} />
  </Menu>
);
