import type { ClientProperties } from '@core/clientProperties';
import { Capabilities } from '@core/constants';

const ALL_CAPABILITIES = Object.values(Capabilities).reduce((all, capability) => all | capability, 0);

/** What every login to the gateway has in common. */
export const createIdentify = (token: string, properties: ClientProperties) => ({
  token,
  capabilities: ALL_CAPABILITIES,
  properties,
  client_state: { guild_versions: {} },
});
