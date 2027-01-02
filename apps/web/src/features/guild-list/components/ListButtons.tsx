import { intl, t } from '@discord/i18n';
import { lists } from '@discord/settings';
import { CirclePlusIcon, CompassIcon } from 'discord-mana';
import { useRoute } from 'wouter';
import { openDiscovery } from '@/features/discovery/lib/openDiscovery';
import { openCreateServer } from '@/features/guilds';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { DISCOVERY_ROUTE } from '@/shared/lib/routes';
import { AddServerMenu } from './AddServerMenu';
import { ListButton } from './ListButton';

export const ListButtons = () => {
  const hasDiscoverButton = lists.use('discoverButton');
  const [isDiscovering] = useRoute(DISCOVERY_ROUTE);

  const { openContextMenu, contextMenu } = useContextMenu((props) => <AddServerMenu {...props} />);

  return (
    <>
      <ListButton
        id="add-server"
        icon={CirclePlusIcon}
        label={intl.string(t.ADD_A_SERVER)}
        onClick={() => void openCreateServer()}
        onContextMenu={openContextMenu}
      />

      {contextMenu}

      {hasDiscoverButton && (
        <ListButton
          id="discover"
          icon={CompassIcon}
          label={intl.string(t.DISCOVER)}
          isSelected={isDiscovering}
          onClick={openDiscovery}
        />
      )}
    </>
  );
};
