import { createContext, type RefObject } from 'react';

/** The positioned layer (popout) that something is rendered in. */
export const ParentLayerContext = createContext<RefObject<HTMLElement | null> | null>(null);

ParentLayerContext.displayName = 'ParentLayerContext';

/**
 * Floating layers that are opened from inside a positioned layer, like a context menu in a popout. They're outside of
 * it in the page, but a click in them still counts as one in the popout.
 */
export const floatingLayerParents = new WeakMap<Element, HTMLElement>();
