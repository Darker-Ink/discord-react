import type { LauncherApp } from './types';

const AUTHORIZE_PAGE = 'https://discord.com/oauth2/authorize';

const hasInstallTypes = ({ integration_types_config: types }: LauncherApp) => {
  return Object.values(types ?? {}).some((config) => config?.oauth2_install_params);
};

/** Whether anyone can add it. */
export const hasAddLink = (app: LauncherApp) => {
  return Boolean(app.custom_install_url || app.install_params || hasInstallTypes(app));
};

/** Where others can add the app. */
export const getAddLink = (app: LauncherApp) => {
  const { id, custom_install_url: customLink, install_params: params } = app;

  if (customLink) {
    return customLink;
  }

  const query = new URLSearchParams({
    client_id: id,
    ...(params && !hasInstallTypes(app) && { permissions: params.permissions, scope: params.scopes.join(' ') }),
  });

  return `${AUTHORIZE_PAGE}?${query}`;
};
