import { startCheckingWebVersion } from './lib/webUpdates';

export { UpdateButton } from './components/UpdateButton';

/** Only the website has versions to compare. */
export const startUpdates = () => {
  if (import.meta.env.MODE === 'site') {
    startCheckingWebVersion();
  }
};
