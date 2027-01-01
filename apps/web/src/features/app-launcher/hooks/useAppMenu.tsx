import { intl, t } from '@discord/i18n';
import { Menu, MenuGroup } from 'discord-mana';
import { isBuiltIn } from '@/features/app-launcher/lib/builtInApp';
import { useLauncher } from '@/features/app-launcher/lib/launcherContext';
import type { LauncherApp } from '@/features/app-launcher/lib/types';
import { useManageAppItems } from '@/features/commands';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useCopyIdItem } from '@/shared/hooks/useCopyIdItem';

interface AppMenuProps {
  app: LauncherApp;
  onClose: () => void;
}

const AppMenu = ({ app, onClose }: AppMenuProps) => {
  const { channel, close } = useLauncher();
  const manageItems = useManageAppItems(app, channel.guild_id, close);
  const copyId = useCopyIdItem(intl.string(t.COPY_ID_APP), app.id);

  return (
    <Menu
      navId="activity-shelf-item-context"
      aria-label={intl.string(t.ACTIVITY_SHELF_ITEM_ACTIONS_MENU_LABEL)}
      onClose={onClose}
      onSelect={undefined}
    >
      <MenuGroup>{manageItems}</MenuGroup>
      <MenuGroup>{copyId}</MenuGroup>
    </Menu>
  );
};

/** What a right click on an app opens. Discord's own commands have nothing. */
export const useAppMenu = (app: LauncherApp) => {
  const { openContextMenu, contextMenu } = useContextMenu((props) => <AppMenu {...props} app={app} />);

  return isBuiltIn(app) ? {} : { openContextMenu, contextMenu };
};
