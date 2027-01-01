import type { AuthorizeInfo, AuthorizeRequest } from '@discord/core';
import { useEffect, useState } from 'react';
import { describeLoadError } from '@/features/apps/lib/describeError';
import { client } from '@/shared/lib/client';

interface Answer {
  request: AuthorizeRequest;
  info?: AuthorizeInfo;
  error?: string | null;
}

/** What Discord says about the access that an app wants. Without a request, nothing is asked. */
export const useAuthorizeInfo = (request: AuthorizeRequest | null) => {
  const [answer, setAnswer] = useState<Answer | null>(null);

  useEffect(() => {
    let isCurrent = true;

    if (request) {
      client.applications.getAuthorizeInfo(request).then(
        (info) => isCurrent && setAnswer({ request, info }),
        (error: unknown) => isCurrent && setAnswer({ request, error: describeLoadError(error) }),
      );
    }

    return () => {
      isCurrent = false;
    };
  }, [request]);

  const isCurrent = answer?.request === request;

  return { info: (isCurrent && answer?.info) || null, error: (isCurrent && answer?.error) || null };
};
