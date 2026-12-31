import type { RequestOptions } from '@discord-react/core';
import { client } from './client';

type RequestMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

const METHODS = { GET: 'get', POST: 'post', PUT: 'put', PATCH: 'patch', DELETE: 'delete' } as const;

/** For requests that packages/core has no action for. */
export const request = <Response = void>(
  method: RequestMethod,
  path: `/${string}`,
  options: RequestOptions = {},
): Promise<Response> => client.rest[METHODS[method]]<Response>(path, options);
