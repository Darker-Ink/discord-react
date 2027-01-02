import { isCategory, isPicked, type Channel, type GuildSettings } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { MenuItem } from 'discord-mana';
import { client } from '@/shared/lib/client';

/**
 * The menu item that adds a channel or category to the list or takes it out, while the user only sees what they picked.
 * Menus read their children, so this can't be a component.
 */
export const renderPickItem = (channel: Channel, settings: GuildSettings | undefined) => {
  const { id, parent_id: parentId, guild_id: guildId = '' } = channel;

  if (!isCategory(channel) && parentId && isPicked(parentId, settings)) {
    return (
      <MenuItem
        id="unpick-category"
        label={intl.string(t.CHANNEL_OPT_OUT_PARENT_CATEGORY)}
        action={() => void client.guilds.setChannelsPicked(guildId, [parentId], false)}
      />
    );
  }

  const isShown = isPicked(id, settings);

  return (
    <MenuItem
      id="pick"
      label={intl.string(isShown ? t.CHANNEL_OPT_OUT : t.CHANNEL_OPT_IN)}
      action={() => void client.guilds.setChannelsPicked(guildId, [id], !isShown)}
    />
  );
};
