import type { LocationMetadata } from '@discord-react/core';
import { createStore } from 'zustand/vanilla';
import { client } from '@/shared/lib/client';
import { selectCountry } from './country';

/** When Discord doesn't say, it's safer to ask. */
const UNKNOWN_LOCATION: LocationMetadata = { country_code: '', consent_required: true };

/** What the law asks for where the user is. Null until it's known. */
export const locationStore = createStore<{ metadata: LocationMetadata | null }>(() => ({ metadata: null }));

let request: Promise<void> | undefined;

/** Only loads it once. */
export const loadLocationMetadata = () => {
  request ??= client.auth
    .getLocationMetadata()
    .catch(() => UNKNOWN_LOCATION)
    .then((metadata) => {
      locationStore.setState({ metadata });
      selectCountry(metadata.country_code);
    });
};
