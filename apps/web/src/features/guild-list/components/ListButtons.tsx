import { CirclePlusIcon, CompassIcon } from 'discord-mana';
import { openCreateServer } from '@/features/guilds';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { AddServerMenu } from './AddServerMenu';
import { ListButton } from './ListButton';

/** There's no place to discover servers yet. */
export const ListButtons = () => {
  const { openContextMenu, contextMenu } = useContextMenu((props) => <AddServerMenu {...props} />);

  return (
    <>
      <ListButton
        id="add-server"
        icon={CirclePlusIcon}
        label="Add a Server"
        onClick={() => void openCreateServer()}
        onContextMenu={openContextMenu}
      />

      {contextMenu}

      <ListButton id="discover" icon={CompassIcon} label="Discover" />
    </>
  );
};
