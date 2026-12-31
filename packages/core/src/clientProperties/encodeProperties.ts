import { toBase64Json } from '@core/lib';
import type { ClientProperties } from './types';

/** For the `X-Super-Properties` header. */
export const encodeProperties = (properties: ClientProperties) => toBase64Json(properties);
