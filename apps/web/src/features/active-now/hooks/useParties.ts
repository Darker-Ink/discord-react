import { useEffect, useState } from 'react';
import { client } from '@/shared/lib/client';
import { getParties, getPlayedAppIds } from '@/features/active-now/lib/parties';

/** Presences change all the time, and nobody has to see that at once. */
const UPDATE_INTERVAL = 1000;

const { presences, relationships, users, voiceStates, widgetConfigs } = client.stores;

/** What friends do at the moment. */
export const useParties = () => {
  const [parties, setParties] = useState(getParties);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    const update = () => {
      timer = undefined;
      setParties(getParties());
      void client.applications.ensure(getPlayedAppIds());
    };

    const schedule = () => {
      timer ??= setTimeout(update, UPDATE_INTERVAL);
    };

    const stops = [presences, relationships, users, voiceStates, widgetConfigs].map((store) =>
      store.subscribe(schedule),
    );

    void client.applications.ensure(getPlayedAppIds());

    return () => {
      clearTimeout(timer);
      stops.forEach((stop) => stop());
    };
  }, []);

  return parties;
};
