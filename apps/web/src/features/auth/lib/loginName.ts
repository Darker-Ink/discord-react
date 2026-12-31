const isPhoneNumber = (name: string) => /^\+?[\d\s().-]+$/.test(name.trim());

/** Numbers with a plus already have one. Waits for a few digits, since an email can start with some too. */
export const needsCountryCode = (name: string) => {
  return isPhoneNumber(name) && !name.trim().startsWith('+') && name.trim().length >= 3;
};

/** Discord only takes digits after the plus, people also write spaces, dashes and brackets. */
export const createLogin = (name: string, countryCode: string) => {
  const login = needsCountryCode(name) ? `${countryCode}${name}` : name;

  return isPhoneNumber(login) ? login.replaceAll(/[^\d+]/g, '') : login.trim();
};
