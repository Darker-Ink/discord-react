import { isPageBuilt, type ServerPageKey } from './pageList';
import { serverSettingsStore } from './serverSettingsStore';

/** For links between the pages. The ones that don't exist yet lead nowhere. */
export const goToPage = (page: ServerPageKey) => {
  if (isPageBuilt(page)) {
    serverSettingsStore.setState({ page });
  }
};
