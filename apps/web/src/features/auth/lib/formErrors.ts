import { APIError, getErrorMessage } from '@discord-react/core';

export interface LoginFormErrors {
  login?: string;
  password?: string;

  /** Everything that isn't about one of the fields. */
  form?: string;
}

/** For problems found before anything is sent. */
export class LoginFormError extends Error {
  readonly errors: LoginFormErrors;

  constructor(errors: LoginFormErrors) {
    super('The form is incomplete');

    this.errors = errors;
  }
}

export const getLoginFormErrors = (error: unknown): LoginFormErrors => {
  if (error === null) {
    return {};
  }

  if (error instanceof LoginFormError) {
    return error.errors;
  }

  const fields = error instanceof APIError ? error.fields : {};
  const login = fields.login ?? fields.email;
  const { password } = fields;

  return login || password ? { login, password } : { form: getErrorMessage(error) };
};
