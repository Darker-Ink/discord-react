import type { Application } from '@discord/core';
import { useEffect, useState } from 'react';
import { describeLoadError } from '@/features/apps/lib/describeError';
import { client } from '@/shared/lib/client';

export interface AppDetails {
  /** Only for apps whose link doesn't say what they need. */
  application: Application | null;

  disclosures: number[];
  hasNewDisclosures: boolean;
}

const loadDetails = async (clientId: string, needsApplication: boolean): Promise<AppDetails> => {
  const [application, { disclosures, all_acked: areSeen }] = await Promise.all([
    needsApplication ? client.applications.get(clientId) : null,
    client.applications.getDisclosures(clientId),
  ]);

  return { application, disclosures, hasNewDisclosures: !areSeen };
};

/** What has to be known about an app before asking Discord about the access it wants. */
export const useAppDetails = (clientId: string, needsApplication: boolean) => {
  const [details, setDetails] = useState<AppDetails | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isCurrent = true;

    loadDetails(clientId, needsApplication).then(
      (loaded) => isCurrent && setDetails(loaded),
      (caught: unknown) => isCurrent && setError(describeLoadError(caught)),
    );

    return () => {
      isCurrent = false;
    };
  }, [clientId, needsApplication]);

  return { details, error };
};
