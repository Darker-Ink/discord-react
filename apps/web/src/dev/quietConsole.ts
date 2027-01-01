/** In dev mode, React only traces itself when `VITE_TRACE_REACT=true` is set. See `quietReact.ts`. */
export const isReactQuiet = import.meta.env.DEV && import.meta.env.VITE_TRACE_REACT !== 'true';

// React looks for these once, when it loads. With them, every element gets a task of the DevTools and every render an
// entry in their timeline, also while they're closed.
if (isReactQuiet) {
  Object.assign(console, { createTask: undefined, timeStamp: undefined });
}
