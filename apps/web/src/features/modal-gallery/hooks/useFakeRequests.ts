import { useLayoutEffect } from 'react';
import { client } from '@/shared/lib/client';

const METHODS = ['get', 'post', 'put', 'patch', 'delete'] as const;

const logRequest = async (...request: unknown[]) => {
  console.info('Not sent:', ...request);

  return undefined as never;
};

/** Keeps the modals from doing anything to a real account while the gallery is open. */
export const useFakeRequests = () => {
  useLayoutEffect(() => {
    const { rest } = client;
    const original = { ...rest };

    for (const method of METHODS) {
      rest[method] = (path, options) => logRequest(method.toUpperCase(), path, options?.body);
    }

    const allowLogout = client.intercept('LOGOUT', () => null);

    return () => {
      Object.assign(rest, original);
      allowLogout();
    };
  }, []);
};
