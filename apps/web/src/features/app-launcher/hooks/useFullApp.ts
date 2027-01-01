import { useEffect } from 'react';
import { isBuiltIn } from '@/features/app-launcher/lib/builtInApp';
import type { LauncherApp } from '@/features/app-launcher/lib/types';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

/** What comes with the commands doesn't say how an app is added. */
export const useFullApp = (app: LauncherApp): { app: LauncherApp; isLoaded: boolean } => {
  const { id } = app;
  const isOwn = isBuiltIn(app);
  const loaded = useClientStore('widgetConfigs', ({ applications }) => applications[id]);

  useEffect(() => {
    if (!isOwn) {
      void client.applications.ensure([id]);
    }
  }, [id, isOwn]);

  return { app: loaded ? { ...app, ...loaded } : app, isLoaded: loaded !== undefined };
};
