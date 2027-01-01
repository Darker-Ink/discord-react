import { intl, t } from '@discord/i18n';
import { layout } from '@discord/settings';
import { CirclePlusIcon, CompassIcon } from 'discord-mana';
import { openCreateServer } from '@/features/guilds';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { AddServerMenu } from './AddServerMenu';
import { ListButton } from './ListButton';

/** There's no place to discover servers yet. */
export const ListButtons = () => {
  const hasDiscoverButton = layout.use('discoverButton');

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
      {hasDiscoverButton && <ListButton id="discover" icon={CompassIcon} label={intl.string(t.DISCOVER)} />}
    </>
  );
};
