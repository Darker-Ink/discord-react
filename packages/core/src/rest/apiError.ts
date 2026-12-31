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
      return [[path.join('.'), value.map(({ message }) => message).join(' ')]];
    }

    return isObject(value) ? flattenErrors(value, [...path, name]) : [];
  });
};

/** An answer from Discord that isn't a success. Failed connections throw what `fetch` throws. */
export class APIError extends Error {
  override name = 'APIError';

  readonly status: number;

  readonly body: APIErrorBody;

  /** Discord's error code, like 50013. 0 when it has none. */
  readonly code: number;

  /** Messages by field name, for forms. */
  readonly fields: Record<string, string>;

  constructor(status: number, body: APIErrorBody) {
    super(body.message ?? `Discord answered ${status}`);

    this.status = status;
    this.body = body;
    this.code = body.code ?? 0;
    this.fields = isObject(body.errors) ? Object.fromEntries(flattenErrors(body.errors)) : {};
  }
}

/** The best text to show for something that was thrown. */
export const getErrorMessage = (error: unknown) => {
  if (error instanceof APIError) {
    return Object.values(error.fields)[0] ?? error.message;
  }

  return "Couldn't reach Discord. Check your connection and try again.";
};
