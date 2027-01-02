import type { ElementType, ReactNode } from 'react';
import { app } from './definePlugin';

interface Props {
  children?: ReactNode;
}

/** What JSX is turned into. It makes elements with the app's React, because a plugin can't have its own. */
export const jsx = (type: ElementType, props: Props, key?: string) => {
  return app.React.createElement(type, key === undefined ? props : { ...props, key });
};

export const jsxs = (type: ElementType, { children, ...props }: { children: ReactNode[] }, key?: string) => {
  return app.React.createElement(type, key === undefined ? props : { ...props, key }, ...children);
};

/** The same in every React. */
export const Fragment = Symbol.for('react.fragment');
