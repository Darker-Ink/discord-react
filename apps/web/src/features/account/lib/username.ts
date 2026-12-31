export const USERNAME_HINT = 'Please only use numbers, letters, underscores _ , or periods.';

const MIN_LENGTH = 2;

export const MAX_USERNAME_LENGTH = 32;

/** Why a username can't be used, or undefined when it looks fine. */
export const getUsernameProblem = (username: string) => {
  if (!/^[A-Za-z0-9_.]*$/.test(username)) {
    return USERNAME_HINT;
  }

  if (username.includes('..')) {
    return 'Username cannot contain repeating dots.';
  }

  if (username.length < MIN_LENGTH || username.length > MAX_USERNAME_LENGTH) {
    return `This must be ${MIN_LENGTH}-${MAX_USERNAME_LENGTH} characters.`;
  }

  return undefined;
};
