/** Discord only takes digits after the plus, people also write spaces, dashes and brackets. */
export const normalizeLogin = (login: string) => {
  const trimmed = login.trim();

  return isPhoneNumber(trimmed) ? trimmed.replaceAll(/[^\d+]/g, '') : trimmed;
};

export const isPhoneNumber = (login: string) => /^\+?[\d\s().-]+$/.test(login.trim());

export const hasCountryCode = (phone: string) => phone.trim().startsWith('+');
