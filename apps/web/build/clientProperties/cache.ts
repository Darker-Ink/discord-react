import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { PropertiesByPlatform } from './fetchProperties.ts';

const CACHE_FILE = path.resolve(import.meta.dirname, '../../../../.cache/client-properties.json');

export interface CachedProperties {
  fetchedAt: number;
  properties: PropertiesByPlatform;
}

export const readCache = async (): Promise<CachedProperties | null> => {
  try {
    return JSON.parse(await readFile(CACHE_FILE, 'utf8'));
  } catch {
    return null;
  }
};

export const writeCache = async (properties: PropertiesByPlatform) => {
  const cached: CachedProperties = { fetchedAt: Date.now(), properties };

  await mkdir(path.dirname(CACHE_FILE), { recursive: true });
  await writeFile(CACHE_FILE, JSON.stringify(cached, null, 2));
};
