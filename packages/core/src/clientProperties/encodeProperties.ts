import { toBase64 } from '@core/lib';
import type { ClientProperties } from './types';

/** For the `X-Super-Properties` header. */
export const encodeProperties = (properties: ClientProperties) => {
  return toBase64(new TextEncoder().encode(JSON.stringify(properties)));
};
