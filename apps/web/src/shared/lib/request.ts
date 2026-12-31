import type { RequestOptions } from '@discord-react/core';
import { client } from './client';

type RequestMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

interface AuditedRequestOptions extends RequestOptions {
  /** Shown in the server's audit log. */
  reason?: string;
}

const METHODS = { GET: 'get', POST: 'post', PUT: 'put', PATCH: 'patch', DELETE: 'delete' } as const;

/** For requests that packages/core has no action for. */
export const request = <Response = void>(
  method: RequestMethod,
  path: `/${string}`,
  { reason, ...options }: AuditedRequestOptions = {},
): Promise<Response> => {
  return client.rest[METHODS[method]]<Response>(path, {
    ...options,
    headers: { ...options.headers, ...(reason && { 'X-Audit-Log-Reason': encodeURIComponent(reason) }) },
  });
};
