import { createStore } from 'zustand/vanilla';
import { dialCodes, type DialCode } from '@/shared/lib/dialCodes';

const findCountry = (country: string) => dialCodes.find((dialCode) => dialCode.country === country);

/** Where the user's phone number is from. */
export const countryStore = createStore<DialCode>(() => findCountry('US')!);

export const selectCountry = (country: string) => {
  const dialCode = findCountry(country);

  if (dialCode) {
    countryStore.setState(dialCode);
  }
};
