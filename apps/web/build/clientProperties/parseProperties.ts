import type { BaseProperties, ClientPlatform } from '@discord-react/core';

const REQUIRED_STRINGS = [
  'os',
  'os_version',
  'browser',
  'browser_user_agent',
  'browser_version',
  'system_locale',
  'release_channel',
];

/** These have to be made by the running client, so the ones from the API aren't used. */
const RUNTIME_ONLY = new Set([
  'client_launch_id',
  'launch_signature',
  'client_heartbeat_session_id',
  'client_app_state',
]);

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

export const parseProperties = (platform: ClientPlatform, response: unknown): BaseProperties => {
  const properties = isObject(response) ? response.properties : undefined;

  if (!isObject(properties)) {
    throw new Error(`cordapi.dolfi.es sent no properties for ${platform}`);
  }

  const invalid = REQUIRED_STRINGS.filter((name) => typeof properties[name] !== 'string');

  if (!Number.isInteger(properties.client_build_number)) {
    invalid.push('client_build_number');
  }

  if (invalid.length > 0) {
    throw new Error(`cordapi.dolfi.es sent bad properties for ${platform}: ${invalid.join(', ')}`);
  }

  const entries = Object.entries(properties).filter(([name]) => !RUNTIME_ONLY.has(name));

  return Object.fromEntries(entries) as BaseProperties;
};
