import { useEffectEvent, useLayoutEffect } from 'react';
import type { SampleAnswer } from '@/features/modal-gallery/lib/samples';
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

/**
 * Keeps the modals from doing anything to a real account while the gallery is open. `?requests=sent` turns it off, for
 * when something else answers them.
 */
export const useFakeRequests = (answers: SampleAnswer[]) => {
  const answer = useEffectEvent(async (method: string, path: string, body: unknown) => {
    console.info('Not sent:', method, path, body);

    const [, , getAnswer] = answers.find((sample) => sample[0] === method && sample[1].test(path)) ?? [];

    return getAnswer?.() as never;
  });

  useLayoutEffect(() => {
    if (new URLSearchParams(window.location.search).get('requests') === 'sent') {
      return;
    }

    const { rest } = client;
    const original = { ...rest };

    for (const method of METHODS) {
      rest[method] = (path, options) => answer(method.toUpperCase(), path, options?.body);
    }

    const allowEvents = IGNORED_EVENTS.map((name) => client.intercept(name, () => null));

    return () => {
      Object.assign(rest, original);
      allowEvents.forEach((allow) => allow());
    };
  }, []);
};
