import { CirclePlusIcon, CompassIcon } from 'discord-mana';
import { openCreateServer } from '@/features/guilds';
import { ListButton } from './ListButton';

/** There's no place to discover servers yet. */
export const ListButtons = () => (
  <>
    <ListButton id="add-server" icon={CirclePlusIcon} label="Add a Server" onClick={() => void openCreateServer()} />
    <ListButton id="discover" icon={CompassIcon} label="Discover" />
  </>
);
