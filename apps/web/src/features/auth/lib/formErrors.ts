import { APIError, getErrorMessage } from '@discord-react/core';

/** Messages by field. `form` has everything that isn't about one of them. */
export type FormErrors<Field extends string> = Partial<Record<Field | 'form', string>>;

export type LoginFormErrors = FormErrors<'login' | 'password'>;

/** For problems found before anything is sent. */
export class LoginFormError extends Error {
  readonly errors: LoginFormErrors;

  constructor(errors: LoginFormErrors) {
    super('The form is incomplete');

    this.errors = errors;
  }
}

/** Picks what a form has fields for. Names a field can also have come after it. */
export const getFormErrors = <Field extends string>(
  error: unknown,
  names: Record<Field, string[]>,
): FormErrors<Field> => {
  const messages = error instanceof APIError ? error.fields : {};

  const found = (Object.entries(names) as [Field, string[]][]).flatMap(([field, aliases]) => {
    const alias = aliases.find((name) => messages[name]);

    return alias ? [[field, messages[alias]]] : [];
  });

  return found.length > 0
    ? (Object.fromEntries(found) as FormErrors<Field>)
    : ({ form: getErrorMessage(error) } as FormErrors<Field>);
};

export const getLoginFormErrors = (error: unknown): LoginFormErrors => {
  if (error === null) {
    return {};
  }

  return error instanceof LoginFormError
    ? error.errors
    : getFormErrors(error, { login: ['login', 'email'], password: ['password'] });
};
