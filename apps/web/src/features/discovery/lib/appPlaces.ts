import { navigate } from 'wouter/use-browser-location';
import { DISCOVERY_APPS_PATH } from '@/shared/lib/routes';

/** Where the user was between the apps, for when they come back to the page. */
let lastPlace = DISCOVERY_APPS_PATH;

export const rememberAppPlace = (place: string) => {
  lastPlace = place;
};

/** The state is how the back button knows that there's something of this page before. */
const go = (place: string) => navigate(place, { state: { fromDiscovery: true } });

export const openApps = () => navigate(lastPlace);

/** What the category with everything recommended counts as. */
export const FEATURED_ID = 0;

export const openAppCategory = (categoryId: number) => {
  go(categoryId === FEATURED_ID ? DISCOVERY_APPS_PATH : `${DISCOVERY_APPS_PATH}/categories/${categoryId}`);
};

export const openApp = (applicationId: string) => go(`${DISCOVERY_APPS_PATH}/${applicationId}`);

interface AppSearch {
  query: string;
  categoryId?: number;

  /** From 1. */
  page?: number;
}

export const openAppSearch = ({ query, categoryId = FEATURED_ID, page = 1 }: AppSearch) => {
  const search = new URLSearchParams({
    ...(query && { q: query }),
    ...(categoryId !== FEATURED_ID && { category_id: `${categoryId}` }),
    ...(page > 1 && { page: `${page}` }),
  });

  go(`${DISCOVERY_APPS_PATH}/search?${search}`);
};

export const goBackInApps = () => {
  if ((window.history.state as { fromDiscovery?: boolean } | null)?.fromDiscovery) {
    window.history.back();
  } else {
    go(DISCOVERY_APPS_PATH);
  }
};
