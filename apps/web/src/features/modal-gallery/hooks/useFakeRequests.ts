import { useLayoutEffect } from 'react';
import { client } from '@/shared/lib/client';

const METHODS = ['get', 'post', 'put', 'patch', 'delete'] as const;

/** What the client tells itself after a request. Without an answer there's nothing in it. */
const IGNORED_EVENTS = [
  'LOGOUT',
  'CHANNEL_CREATE',
  'GUILD_MEMBER_UPDATE',
  'INVITE_ACCEPTED',
  'INVITE_CREATED',
  'JOIN_REQUEST_CHANGE',
] as const;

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

    const allowEvents = IGNORED_EVENTS.map((name) => client.intercept(name, () => null));

    return () => {
      Object.assign(rest, original);
      allowEvents.forEach((allow) => allow());
    };
  }, []);
};
