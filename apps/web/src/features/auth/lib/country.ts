import { createStore } from 'zustand/vanilla';
import { CALLING_CODES } from './callingCodes';

export interface Country {
  /** Like `US`. */
  id: string;

  name: string;

  /** Without the plus. */
  callingCode: string;
}

const names = new Intl.DisplayNames('en-US', { type: 'region' });

export const COUNTRIES: Country[] = Object.entries(CALLING_CODES)
  .flatMap(([id, codes]) => codes.map((callingCode) => ({ id, name: names.of(id) ?? id, callingCode })))
  .sort((a, b) => a.name.localeCompare(b.name));

const findCountry = (id: string) => COUNTRIES.find((country) => country.id === id);

/** Where the user's phone number is from. */
export const countryStore = createStore<Country>(() => findCountry('US')!);

export const selectCountry = (id: string) => {
  const country = findCountry(id);

  if (country) {
    countryStore.setState(country);
  }
};
