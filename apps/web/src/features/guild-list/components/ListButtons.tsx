import { CirclePlusIcon, CompassIcon } from 'discord-mana';
import { ListButton } from './ListButton';

/** They don't do anything yet. */
export const ListButtons = () => (
  <>
    <ListButton id="add-server" icon={CirclePlusIcon} label="Add a Server" />
    <ListButton id="discover" icon={CompassIcon} label="Discover" />
  </>
);
