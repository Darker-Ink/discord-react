import { useEffect } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

/** The id until the name is there. */
export const AppName = ({ id }: { id: string }) => {
  const name = useClientStore('widgetConfigs', (state) => state.applications[id]?.name);

  useEffect(() => {
    if (id) {
      void client.applications.ensure([id]);
    }
  }, [id]);

  return <strong>{name ?? id}</strong>;
};
