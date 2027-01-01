// Has to come before React, which is why it isn't sorted.
import { isReactQuiet } from '@/dev/quietConsole';
import React from 'react';

interface Internals {
  recentlyCreatedOwnerStacks: number;
}

const INTERNALS = '__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE';

const getInternals = () => (React as unknown as Record<string, Internals | undefined>)[INTERNALS];

/**
 * In dev mode, React makes an error for each element, only for its stack: that took half of the time in a busy channel.
 * It stops when it made too many of them, so this says it did. Warnings still name the components they come from.
 */
const stopStacks = () => {
  const internals = getInternals();

  if (internals) {
    Object.defineProperty(internals, 'recentlyCreatedOwnerStacks', { get: () => Infinity, set: () => {} });
  }
};

if (isReactQuiet) {
  stopStacks();
}
