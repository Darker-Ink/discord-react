import { blamePlugin, isFromApp, markError, markFromApp } from './blame';

/** What the original returned in the call that runs now, if it was called. */
export interface Call {
  done?: { result: unknown };
}

interface GuardOptions {
  name: string;
  plugin: string;
  call: Call;

  /** What to use when the replacement fails. */
  original: unknown;
}

type AnyFunction = (...args: unknown[]) => unknown;

/** What `memo` returns. */
interface Memo {
  $$typeof: symbol;
  type: unknown;
}

const MEMO = Symbol.for('react.memo');

const HOOK_RE = /^use[A-Z]/;

const COMPONENT_RE = /^[A-Z]/;

const isFunction = (value: unknown): value is AnyFunction => typeof value === 'function';

const isMemo = (value: unknown): value is Memo => (value as Memo | null)?.$$typeof === MEMO;

const isComponent = (name: string) => COMPONENT_RE.test(name);

/** React has to see what they throw, and they can't be swapped in the middle of a render. */
const isRendered = (name: string) => isComponent(name) || HOOK_RE.test(name);

/** Remembers what the app throws by itself, so that no plugin gets blamed for it. */
export const guardOriginal = (original: unknown, name: string, call: Call) => {
  // React compares components, so they have to stay the same.
  if (!isFunction(original) || isComponent(name)) {
    return original;
  }

  return new Proxy(original, {
    apply: (target, self, args) => {
      try {
        const result: unknown = Reflect.apply(target, self, args);

        call.done = { result };

        if (result instanceof Promise) {
          result.catch(markFromApp);
        }

        return result;
      } catch (error) {
        markFromApp(error);

        throw error;
      }
    },
  });
};

const guardRendered = (replacement: AnyFunction, plugin: string) =>
  new Proxy(replacement, {
    apply: (target, self, args) => {
      try {
        return Reflect.apply(target, self, args);
      } catch (error) {
        markError(plugin, error);

        throw error;
      }
    },
  });

const guardCalled = (replacement: AnyFunction, { plugin, original, call }: GuardOptions) =>
  new Proxy(replacement, {
    apply: (target, self, args) => {
      const outer = call.done;

      call.done = undefined;

      try {
        const result: unknown = Reflect.apply(target, self, args);

        if (result instanceof Promise) {
          result.catch((error: unknown) => {
            if (!isFromApp(error)) {
              blamePlugin(plugin, error);
            }
          });
        }

        return result;
      } catch (error) {
        if (isFromApp(error) || !isFunction(original)) {
          throw error;
        }

        blamePlugin(plugin, error);

        // Calling it again could send something twice.
        return call.done ? (call.done as { result: unknown }).result : Reflect.apply(original, self, args);
      } finally {
        call.done = outer;
      }
    },
  });

/** Keeps the app working when a replacement throws. Anything that isn't a function stays as it is. */
export const guard = (replacement: unknown, options: GuardOptions): unknown => {
  const { name, plugin, original } = options;

  if (replacement === original) {
    return replacement;
  }

  if (isMemo(replacement)) {
    return { ...replacement, type: guard(replacement.type, options) };
  }

  if (!isFunction(replacement)) {
    return replacement;
  }

  return isRendered(name) ? guardRendered(replacement, plugin) : guardCalled(replacement, options);
};
