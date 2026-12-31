/** Discord only takes digits after the plus, people also write spaces, dashes and brackets. */
export const normalizeLogin = (login: string) => {
  const trimmed = login.trim();

  return isPhoneNumber(trimmed) ? trimmed.replaceAll(/[^\d+]/g, '') : trimmed;
};

export const isPhoneNumber = (login: string) => /^\+?[\d\s().-]+$/.test(login.trim());

/** Numbers with a plus already have one. Waits for a few digits, since an email can start with some too. */
export const needsCountryCode = (login: string) => {
  return isPhoneNumber(login) && !login.trim().startsWith('+') && login.trim().length >= 3;
};
