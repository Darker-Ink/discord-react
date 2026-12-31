import type { ClientProperties } from './types';

/** For the `X-Super-Properties` header. */
export const encodeProperties = (properties: ClientProperties) => {
  const bytes = new TextEncoder().encode(JSON.stringify(properties));

  return btoa(String.fromCharCode(...bytes));
};
