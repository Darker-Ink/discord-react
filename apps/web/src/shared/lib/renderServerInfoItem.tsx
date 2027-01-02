import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { getGuildIconURL, MenuItem } from 'discord-mana';
import { getGuildBannerURL } from './cdn';
import { renderCopyItem } from './renderCopyItem';

const ICON_SIZE = 1024;
const BANNER_SIZE = 480;

/** For developers: copies the id of a server, or the links of its pictures. */
export const renderServerInfoItem = (guild: Guild) => {
  const icon = guild.icon && getGuildIconURL({ ...guild, size: ICON_SIZE, canAnimate: true });
  const banner = getGuildBannerURL(guild, BANNER_SIZE, true);

  return (
    <MenuItem id="copy-server-info" label={intl.string(t.COPY_ID_SERVER_INFO)}>
      {renderCopyItem(intl.string(t.COPY_ID_GUILD), guild.id)}
      {icon && renderCopyItem(intl.string(t.COPY_SERVER_ICON_LINK), icon)}
      {banner && renderCopyItem(intl.string(t.COPY_SERVER_BANNER_LINK), banner)}
    </MenuItem>
  );
};
