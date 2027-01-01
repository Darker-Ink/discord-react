import type { Application } from '@discord/core';
import { t } from '@discord/i18n';
import { ApplicationIntegrationType } from 'discord-api-types/v10';
import { ServerIcon, UserPlusIcon } from 'discord-mana';

/** In the order that they're shown. */
const INSTALL_TYPES = [
  {
    type: ApplicationIntegrationType.UserInstall,
    icon: UserPlusIcon,
    title: t.OAUTH2_INTEGRATION_SELECT_USER,
    subtitle: t.OAUTH2_INTEGRATION_SELECT_USER_SUBTITLE,
  },
  {
    type: ApplicationIntegrationType.GuildInstall,
    icon: ServerIcon,
    title: t.OAUTH2_INTEGRATION_SELECT_GUILD,
    subtitle: t.OAUTH2_INTEGRATION_SELECT_GUILD_SUBTITLE,
  },
];

export const getInstallParams = (application: Application, type: ApplicationIntegrationType) => {
  return application.integration_types_config?.[type]?.oauth2_install_params;
};

/** Where an app is set up to be added. */
export const getInstallTypes = (application: Application) => {
  return INSTALL_TYPES.filter(({ type }) => getInstallParams(application, type));
};
