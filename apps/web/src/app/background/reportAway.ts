import type { PowerState } from '@discord-react/core';
import { client } from '@/shared/lib/client';

const CHECK_INTERVAL = 10_000;

/** How soon a connection has to answer after the computer slept. */
const CONNECTION_TIMEOUT = 5000;

/** In the desktop app, using another window isn't being away. A browser only knows about its own page. */
export const startAwayReports = () => {
  const { desktop } = window;

  if (!desktop) {
    return;
  }

  let wasAsleep = false;

  const onChange = ({ isAsleep, isLocked }: PowerState) => {
    client.idle.setAway(isAsleep || isLocked);

    if (isAsleep) {
      void client.settings.flush();
    } else if (wasAsleep) {
      client.gateway.checkConnection(CONNECTION_TIMEOUT);
    }

    wasAsleep = isAsleep;
  };

  const report = async () => {
    client.idle.reportSystemIdle(await desktop.power.getIdleTime());
  };

  desktop.power.onChange(onChange);
  setInterval(() => void report(), CHECK_INTERVAL);
};
