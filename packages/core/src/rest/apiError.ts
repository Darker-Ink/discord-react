import { ErrorCode } from '@core/constants';

/** A field's errors, or more fields. */
interface FieldErrors {
  _errors?: { code: string; message: string }[];

  [field: string]: unknown;
}

export interface APIErrorBody {
  code?: number;
  message?: string;
  errors?: FieldErrors;

  [name: string]: unknown;
}

const isObject = (value: unknown): value is FieldErrors => typeof value === 'object' && value !== null;

/** `{ login: { _errors: [...] } }` → `{ login: 'Login or password is invalid.' }`, with nested names joined by dots. */
const flattenErrors = (errors: FieldErrors, path: string[] = []): [field: string, message: string][] => {
  return Object.entries(errors).flatMap(([name, value]) => {
    if (name === '_errors' && Array.isArray(value)) {
      return [[path.join('.'), value[0]?.message ?? '']];
    }

    return isObject(value) ? flattenErrors(value, [...path, name]) : [];
  });
};

const getServerMessage = ({ message, captcha_key: captcha }: APIErrorBody) => {
  // Only seen when the captcha was closed or couldn't be shown.
  const text: unknown = message ?? (Array.isArray(captcha) ? captcha[0] : undefined);

  return typeof text === 'string' && text !== '' ? text : null;
};

/** An answer from Discord that isn't a success. Failed connections throw what `fetch` throws. */
export class APIError extends Error {
  override name = 'APIError';

  readonly status: number;

  readonly body: APIErrorBody;

  /** Discord's error code, like 50013. 0 when it has none. */
  readonly code: number;

  /** Discord's own text, in the user's language. Null when it gave none. */
  readonly serverMessage: string | null;

  /** The first message of each field, for forms. */
  readonly fields: Record<string, string>;

  constructor(status: number, body: APIErrorBody) {
    const serverMessage = getServerMessage(body);

    super(serverMessage ?? `Discord answered ${status}`);

    this.serverMessage = serverMessage;
    this.status = status;
    this.body = body;
    this.code = body.code ?? 0;
    this.fields = isObject(body.errors) ? Object.fromEntries(flattenErrors(body.errors)) : {};
  }
}

/** A 401 can also ask for two-factor authentication, that one has its own code. */
export const isInvalidToken = ({ status, code }: APIError) => {
  return status === 401 && (code === 0 || code === ErrorCode.Unauthorized);
};

/** The user closed the captcha, or it couldn't be shown. */
export const isUnsolvedCaptcha = (error: unknown) => error instanceof APIError && 'captcha_key' in error.body;

/**
 * What Discord says is wrong. Null when it says nothing or can't be reached, then the app shows its own text.
 */
export const getErrorMessage = (error: unknown) => {
  return error instanceof APIError ? (Object.values(error.fields)[0] ?? error.serverMessage) : null;
};
