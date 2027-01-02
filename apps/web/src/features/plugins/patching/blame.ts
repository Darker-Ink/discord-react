/** The plugins that made an error, by the error. */
const blamed = new WeakMap<object, string>();

/** What the app itself threw while a plugin called it. */
const fromApp = new WeakSet<object>();

type FailureHandler = (plugin: string, error: unknown) => void;

let handleFailure: FailureHandler = (plugin, error) => console.error(`The plugin ${plugin} failed`, error);

const isObject = (value: unknown): value is object => typeof value === 'object' && value !== null;

export const setFailureHandler = (handler: FailureHandler) => {
  handleFailure = handler;
};

/** Stops the plugin, but not before what runs now is done. */
export const blamePlugin = (plugin: string, error: unknown) => {
  markError(plugin, error);
  queueMicrotask(() => handleFailure(plugin, error));
};

/** Only remembers who made the error, for when it reaches something that has to know. */
export const markError = (plugin: string, error: unknown) => {
  if (isObject(error) && !blamed.has(error) && !fromApp.has(error)) {
    blamed.set(error, plugin);
  }
};

export const getBlamed = (error: unknown) => (isObject(error) ? blamed.get(error) : undefined);

export const markFromApp = (error: unknown) => {
  if (isObject(error) && !blamed.has(error)) {
    fromApp.add(error);
  }
};

export const isFromApp = (error: unknown) => isObject(error) && fromApp.has(error);
