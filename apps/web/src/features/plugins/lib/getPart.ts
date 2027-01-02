import type { AppParts } from './appParts';

let parts: AppParts | null = null;

const waiting = new Set<() => void>();

export const loadAppParts = async () => {
  ({ appParts: parts } = await import('./appParts'));
  waiting.forEach((action) => action());
  waiting.clear();
};

export const getPart = <Name extends keyof AppParts>(name: Name): AppParts[Name] => {
  if (!parts) {
    throw new Error(`\`${name}\` isn't there yet in \`patches\`. Use it in \`start\`, or in what replaces something.`);
  }

  return parts[name];
};

/** Runs it as soon as there's something to get. */
export const onAppReady = (action: () => void) => {
  if (parts) {
    action();
  } else {
    waiting.add(action);
  }
};
