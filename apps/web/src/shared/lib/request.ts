export interface RequestOptions {
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined>;

  /** Shown in the server's audit log. */
  reason?: string;
}

export type RequestMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/** Only logs for now. packages/core gets the real one with the login. */
export const request = async <Response = void>(
  method: RequestMethod,
  path: `/${string}`,
  options: RequestOptions = {},
): Promise<Response> => {
  console.info(method, path, options);

  return undefined as Response;
};
