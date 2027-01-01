import type { ClientStatus } from '@core/types';

/** Shows a phone in place of the dot. */
export const isMobileOnline = ({ mobile, desktop, vr }: ClientStatus = {}) => {
  return mobile === 'online' && desktop !== 'online' && vr !== 'online';
};

export const isVrOnline = ({ vr }: ClientStatus = {}) => vr === 'online';
