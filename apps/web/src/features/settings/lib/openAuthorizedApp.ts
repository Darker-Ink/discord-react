import { searchAuthorizations } from './authorizations';
import { openSettings } from './openSettings';

/** Opens the apps that can use the account, with only this one in the list. */
export const openAuthorizedApp = (name: string) => {
  openSettings('authorized_apps_category');
  searchAuthorizations(name);
};
