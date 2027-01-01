import { Routes } from '@core/constants';
import type { AppActivity } from '@core/types';
import type { Application } from './applications';
import type { ActionContext } from './context';

/** A picture that an app can show in someone's status. */
interface AppAsset {
  id: string;
  name: string;
}

interface ExternalAsset {
  url: string;
  external_asset_path: string;
}

const isUrl = (image: string) => image.startsWith('http:') || image.startsWith('https:');

/** For programs on this device that show something in the user's status. */
export const createAppActivityActions = ({ rest, dispatcher }: ActionContext) => {
  const assets = new Map<string, AppAsset[]>();

  /** What Discord calls its copies, by their address. */
  const copies = new Map<string, string>();

  const loadAssets = async (applicationId: string) => {
    const loaded = await rest.get<AppAsset[]>(Routes.applications.assets(applicationId));

    assets.set(applicationId, loaded);

    return loaded;
  };

  const copy = async (applicationId: string, urls: string[]) => {
    const missing = urls.filter((url) => !copies.has(url));

    if (missing.length === 0) {
      return;
    }

    const made = await rest.post<ExternalAsset[]>(Routes.applications.externalAssets(applicationId), {
      body: { urls: missing },
    });

    made.forEach(({ url, external_asset_path: path }) => copies.set(url, `mp:${path}`));
  };

  const findAssets = async (applicationId: string, names: string[]) => {
    const known = assets.get(applicationId) ?? (await loadAssets(applicationId));
    const isComplete = names.every((name) => known.some((asset) => asset.name === name));

    return isComplete ? known : loadAssets(applicationId);
  };

  return {
    /** The program's own app. It rejects when there's none with this id. */
    getApplication: (applicationId: string) => {
      return rest.get<Application>(Routes.applications.rpc(applicationId), { retries: 3 });
    },

    /** Turns names and addresses of pictures into what goes in an activity. Those that don't exist are missing. */
    resolveImages: async (applicationId: string, images: string[]): Promise<Record<string, string>> => {
      const names = images.filter((image) => !isUrl(image));

      await copy(applicationId, images.filter(isUrl));

      const found = names.length > 0 ? await findAssets(applicationId, names) : [];

      const entries = images.flatMap((image) => {
        const value = copies.get(image) ?? found.find(({ name }) => name === image)?.id;

        return value ? [[image, value] as const] : [];
      });

      return Object.fromEntries(entries);
    },

    /** Null takes it away. */
    set: (connectionId: string, activity: AppActivity | null) => {
      dispatcher.dispatch('APP_ACTIVITY_CHANGE', { connectionId, activity });
    },
  };
};
