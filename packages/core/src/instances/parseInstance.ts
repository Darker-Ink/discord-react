import { isRecord } from '../isRecord';
import { PREFERRED_API_VERSION } from './presets';
import type { Instance } from './types';

const HTTP = ['http:', 'https:'];
const WEBSOCKET = ['ws:', 'wss:'];

const readRecord = (value: unknown, field: string) => {
  if (!isRecord(value)) throw new Error(`"${field}" must be an object`);
  return value;
};

const readString = (value: unknown, field: string) => {
  if (typeof value !== 'string' || value === '') throw new Error(`"${field}" must be a non-empty string`);
  return value;
};

const readUrl = (value: unknown, field: string, protocols: string[]) => {
  const url = readString(value, field);
  if (!URL.canParse(url) || !protocols.includes(new URL(url).protocol)) {
    throw new Error(`"${field}" must be an absolute ${protocols.map((protocol) => `${protocol}//`).join(' or ')} URL`);
  }
  return url.replace(/\/+$/, '');
};

const isVersion = (value: unknown): value is number => Number.isInteger(value);

const readApiVersion = (value: unknown) => {
  const versions = readRecord(value, 'api_versions');
  if (!isVersion(versions.default)) throw new Error('"api_versions.default" must be a whole number');
  if (!Array.isArray(versions.supported) || !versions.supported.every(isVersion)) {
    throw new Error('"api_versions.supported" must be a list of whole numbers');
  }
  return versions.supported.includes(PREFERRED_API_VERSION) ? PREFERRED_API_VERSION : versions.default;
};

/** Turns the content of an instance file into an `Instance`, or throws an error naming the field that is wrong. */
export const parseInstance = (id: string, file: unknown): Instance => {
  const { name, software, endpoints, api_versions } = readRecord(file, 'instance file');
  const { name: softwareName, version } = readRecord(software, 'software');
  const { api, gateway, cdn, web, media_proxy, remote_auth } = readRecord(endpoints, 'endpoints');
  return {
    id,
    name: readString(name, 'name'),
    software: {
      name: readString(softwareName, 'software.name'),
      version: version == null ? undefined : readString(version, 'software.version'),
    },
    endpoints: {
      api: readUrl(api, 'endpoints.api', HTTP),
      gateway: readUrl(gateway, 'endpoints.gateway', WEBSOCKET),
      cdn: readUrl(cdn, 'endpoints.cdn', HTTP),
      web: web == null ? undefined : readUrl(web, 'endpoints.web', HTTP),
      mediaProxy: media_proxy == null ? undefined : readUrl(media_proxy, 'endpoints.media_proxy', HTTP),
      remoteAuth: remote_auth == null ? undefined : readUrl(remote_auth, 'endpoints.remote_auth', WEBSOCKET),
    },
    apiVersion: readApiVersion(api_versions),
  };
};
