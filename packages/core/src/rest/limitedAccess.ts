import { LIMITED_ACCESS_CODES } from '@core/constants';
import type { APIError } from './apiError';

export type LimitedTarget = keyof typeof LIMITED_ACCESS_CODES;

const isWithin = (code: number, { first, last }: { first: number; last: number }) => code >= first && code <= last;

/** Whose limits an error is about. Null for other errors. */
export const getLimitedTarget = ({ status, code }: APIError): LimitedTarget | null => {
  if (status >= 400 && status < 500 && isWithin(code, LIMITED_ACCESS_CODES.account)) {
    return 'account';
  }

  return status === 403 && isWithin(code, LIMITED_ACCESS_CODES.guild) ? 'guild' : null;
};
