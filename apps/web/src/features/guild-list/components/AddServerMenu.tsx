import { intl, t } from '@discord-react/intl';
import { Menu, MenuItem } from 'discord-mana';
import { openCreateServer } from '@/features/guilds';

/** For a right click on "Add a Server". */
export const AddServerMenu = ({ onClose }: { onClose: () => void }) => (
  <Menu
    navId="add-server-menu"
    aria-label={intl.string(t.GUILD_ACTIONS_MENU_LABEL)}
    onClose={onClose}
    onSelect={onClose}
  >
    <MenuItem id="join" label={intl.string(t.JOIN_SERVER_BUTTON_CTA)} action={() => void openCreateServer('join')} />
    <MenuItem id="create" label={intl.string(t.CREATE_SERVER_BUTTON_CTA)} action={() => void openCreateServer()} />
  </Menu>
);
