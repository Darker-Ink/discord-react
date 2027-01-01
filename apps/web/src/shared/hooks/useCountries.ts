import { createTextHook, intl } from '@discord-react/intl';
import { COUNTRY_NAMES } from '@/shared/lib/countryNames';
import { dialCodes } from '@/shared/lib/dialCodes';

/** The countries with their dial codes, in the order of the language. */
export const useCountries = createTextHook(() =>
  dialCodes
    .map((dialCode) => ({ ...dialCode, name: intl.string(COUNTRY_NAMES[dialCode.country]) }))
    .toSorted((a, b) => a.name.localeCompare(b.name, intl.currentLocale)),
);
