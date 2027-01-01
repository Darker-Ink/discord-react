/**
 * Checks what programs send. Gives what's wrong, in the words that programs get from Discord, or null. Only things that
 * are required can't be left out.
 */
export type Check = (label: string, value: unknown) => string | null;

const isObject = (value: unknown): value is Record<string, unknown> => {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
};

const optional = (check: Check): Check => {
  return (label, value) => (value === undefined ? null : check(label, value));
};

const isLink = (value: string) => /^[a-z][a-z\d+.-]*:\S+$/i.test(value);

export const text = (min: number, max: number, { link = false } = {}) => {
  return optional((label, value) => {
    if (typeof value !== 'string') {
      return `"${label}" must be a string`;
    }

    if (value === '') {
      return `"${label}" is not allowed to be empty`;
    }

    if (link && !isLink(value)) {
      return `"${label}" must be a valid uri`;
    }

    if (value.length < min) {
      return `"${label}" length must be at least ${min} characters long`;
    }

    return value.length > max ? `"${label}" length must be less than or equal to ${max} characters long` : null;
  });
};

export const number = (min = -Infinity) => {
  return optional((label, value) => {
    if (typeof value !== 'number' || Number.isNaN(value)) {
      return `"${label}" must be a number`;
    }

    return value < min ? `"${label}" must be larger than or equal to ${min}` : null;
  });
};

export const flag = optional((label, value) => (typeof value === 'boolean' ? null : `"${label}" must be a boolean`));

export const oneOf = (values: unknown[]) => {
  return optional((label, value) => {
    return values.includes(value) ? null : `"${label}" must be one of [${values.join(', ')}]`;
  });
};

export const list = (
  item: Check,
  { min = 0, max = Infinity, length }: { min?: number; max?: number; length?: number },
) => {
  return optional((label, value) => {
    if (!Array.isArray(value)) {
      return `"${label}" must be an array`;
    }

    for (const [index, entry] of value.entries()) {
      const reason = item(String(index), entry);

      if (reason) {
        return `"${label}" at position ${index} fails because [${reason}]`;
      }
    }

    if (value.length < min) {
      return `"${label}" must contain at least ${min} items`;
    }

    if (value.length > max) {
      return `"${label}" must contain less than or equal to ${max} items`;
    }

    return length !== undefined && value.length !== length ? `"${label}" must contain ${length} items` : null;
  });
};

/** Other keys don't matter. */
export const object = (checks: Record<string, Check>) => {
  return optional((label, value) => {
    if (!isObject(value)) {
      return `"${label}" must be an object`;
    }

    for (const [key, check] of Object.entries(checks)) {
      const reason = check(key, value[key]);

      if (reason) {
        return `child "${key}" fails because [${reason}]`;
      }
    }

    return null;
  });
};

export const required = (check: Check): Check => {
  return (label, value) => (value === undefined ? `"${label}" is required` : check(label, value));
};

export const orNull =
  (check: Check): Check =>
  (label, value) =>
    value === null ? null : check(label, value);
