import type { Loadable } from '@core/lib';
import type { ActionContext } from './context';

export interface LoaderOptions<Value> {
  get: (key: string) => Loadable<Value> | undefined;

  /** Dispatches the event with the new state. */
  set: (key: string, loadable: Loadable<Value>) => void;

  request: (key: string) => Promise<Value>;

  /** How long a value is used before it's fetched again, in milliseconds. For good when it's missing. */
  maxAge?: number;
}

export type Load<Value> = (key: string, options?: { force?: boolean }) => Promise<Value | null>;

/**
 * Makes a function that fetches something once, however often it's called. It gives the value, or null when that failed.
 * The error is in the store then.
 */
export const createLoader = <Value>(
  { stores }: Pick<ActionContext, 'stores'>,
  { get, set, request, maxAge = Infinity }: LoaderOptions<Value>,
): Load<Value> => {
  const running = new Map<string, Promise<Value | null>>();

  const load = async (key: string) => {
    const { token } = stores.session.getState();

    /** The answer may come after a logout. */
    const isSameSession = () => Boolean(token) === Boolean(stores.session.getState().token);

    set(key, { ...get(key), isLoading: true, error: undefined });

    try {
      const value = await request(key);

      if (isSameSession()) {
        set(key, { value, isLoading: false, loadedAt: Date.now() });
      }

      return value;
    } catch (error) {
      if (isSameSession()) {
        set(key, { ...get(key), isLoading: false, error });
      }

      return null;
    } finally {
      running.delete(key);
    }
  };

  return (key, { force = false } = {}) => {
    const known = get(key);

    if (!force && known?.value !== undefined && Date.now() - (known.loadedAt ?? 0) < maxAge) {
      return Promise.resolve(known.value);
    }

    const current = running.get(key) ?? load(key);

    running.set(key, current);

    return current;
  };
};
