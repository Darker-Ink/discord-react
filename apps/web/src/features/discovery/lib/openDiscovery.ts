import { navigate } from 'wouter/use-browser-location';
import { DISCOVERY_SERVERS_PATH } from '@/shared/lib/routes';

/** Goes to the public servers, the way they were left. */
export const openDiscovery = () => navigate(DISCOVERY_SERVERS_PATH);
