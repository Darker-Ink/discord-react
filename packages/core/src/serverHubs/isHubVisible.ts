import { ServerHubStatus } from '@core/constants';
import type { Guild } from '@core/types';

/**
 * Whether the channel list has a server's hub. Discord is still giving it to more servers, and only those have settings
 * for it. `canManage` is for people who can manage the server, they see it before it's published.
 */
export const isHubVisible = ({ guild_space_settings: settings }: Guild, canManage: boolean) => {
  return Boolean(settings?.enabled) && (canManage || settings?.publish_status === ServerHubStatus.Published);
};
