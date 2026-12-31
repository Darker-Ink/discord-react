import type { BaseProperties, ClientPlatform } from '@discord-react/core';
import { parseProperties } from './parseProperties.ts';

const PLATFORMS: ClientPlatform[] = ['web', 'windows', 'mac', 'linux'];
const TIMEOUT = 10_000;

export type PropertiesByPlatform = Record<ClientPlatform, BaseProperties>;

const fetchPlatform = async (platform: ClientPlatform) => {
  const response = await fetch(`https://cordapi.dolfi.es/api/v2/properties/${platform}`, {
    method: 'POST',
    signal: AbortSignal.timeout(TIMEOUT),
  });

  // 202 means it has no properties to give right now.
  if (response.status !== 200) {
    throw new Error(`cordapi.dolfi.es answered ${response.status} for ${platform}`);
  }

  return [platform, parseProperties(platform, await response.json())] as const;
};

export const fetchProperties = async () => {
  const properties = await Promise.all(PLATFORMS.map(fetchPlatform));

  return Object.fromEntries(properties) as PropertiesByPlatform;
};
