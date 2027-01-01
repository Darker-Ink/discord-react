import type { APIProfileApplication } from 'discord-mana';
import { getOpenGuildId } from '@/shared/lib/routes';
import { openAppLink, openAuthorize } from './openAuthorize';

/** What the "Add App" button does: the app's own page, or asking for what the app is set up to need. */
export const addApp = ({
  id,
  custom_install_url: link,
  integration_types_config,
  install_params,
}: APIProfileApplication) => {
  const guildId = getOpenGuildId();

  if (link) {
    if (!openAppLink(link)) {
      window.open(link, '_blank', 'noopener,noreferrer');
    }

    return;
  }

  const hasInstallTypes = Object.values(integration_types_config ?? {}).some((config) => config?.oauth2_install_params);

  if (hasInstallTypes) {
    void openAuthorize({ clientId: id, guildId });
  } else if (install_params) {
    void openAuthorize({
      clientId: id,
      guildId,
      scopes: install_params.scopes,
      permissions: install_params.permissions,
    });
  }
};
