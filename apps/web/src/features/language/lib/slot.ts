import { createElement, Fragment, type ReactNode } from 'react';

/** Puts a component into a message, where it has a hook like `$[](userHook)`. */
export const slot = (content: ReactNode) => {
  const renderSlot = (_text: ReactNode, key: string) => createElement(Fragment, { key }, content);

  return renderSlot;
};
