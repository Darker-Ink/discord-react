import { ChannelType, Permissions } from '@discord-react/core';
import { CirclePlusIcon, FolderPlusIcon, MenuItem } from 'discord-mana';
import { openCreateChannel } from './openCreateChannel';

interface CreateChannelItemsOptions {
  hasIcons?: boolean;
}

/** The menu items to add a channel or category to a server. Menus read their children, so it's no component. */
export const renderCreateChannelItems = (
  guildId: string,
  can: (permission: bigint) => boolean,
  { hasIcons = false }: CreateChannelItemsOptions = {},
) => {
  if (!can(Permissions.ManageChannels)) {
    return null;
  }

  return [
    <MenuItem
      key="create-channel"
      id="create-channel"
      label="Create Channel"
      icon={hasIcons ? CirclePlusIcon : undefined}
      action={() => openCreateChannel(guildId)}
    />,

    <MenuItem
      key="create-category"
      id="create-category"
      label="Create Category"
      icon={hasIcons ? FolderPlusIcon : undefined}
      action={() => openCreateChannel(guildId, { type: ChannelType.GuildCategory })}
    />,
  ];
};
