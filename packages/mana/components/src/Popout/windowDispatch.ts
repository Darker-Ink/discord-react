import { createContext, useContext } from 'react';

export const ComponentActions = {
  POPOUT_CLOSE: 'POPOUT_CLOSE',
  POPOUT_CLOSE_AFTER_MODALS: 'POPOUT_CLOSE_AFTER_MODALS',
  POPOUT_SHOW: 'POPOUT_SHOW',
  POPOUT_HIDE: 'POPOUT_HIDE',
  MODAL_CLOSE: 'MODAL_CLOSE',
  MEDIA_MODAL_CLOSE: 'MEDIA_MODAL_CLOSE',
} as const;

export type ComponentAction = (typeof ComponentActions)[keyof typeof ComponentActions];

type Listener = (payload?: unknown) => void;

// A per-window event bus components use to ask each other to do things (e.g. close every popout).
export class ComponentDispatcher {
  #listeners = new Map<string, Listener[]>();

  dispatch(action: string, payload?: unknown) {
    for (const listener of [...(this.#listeners.get(action) ?? [])]) listener(payload);
    return this;
  }

  hasSubscribers(action: string) {
    return (this.#listeners.get(action)?.length ?? 0) > 0;
  }

  subscribe(action: string, listener: Listener) {
    const listeners = this.#listeners.get(action) ?? [];
    if (!listeners.includes(listener)) this.#listeners.set(action, [...listeners, listener]);
    return this;
  }

  unsubscribe(action: string, listener: Listener) {
    const listeners = this.#listeners.get(action);
    if (listeners != null)
      this.#listeners.set(
        action,
        listeners.filter((l) => l !== listener),
      );
    return this;
  }
}

// Discord's client handles Escape with a global keybind that asks, in order, the media viewer, the
// popouts opened last (including ones inside a modal), the modal stack and then popouts that were
// open below the modals to close. Without the client, the dispatcher does it itself.
const ESCAPE_ACTIONS = [
  ComponentActions.MEDIA_MODAL_CLOSE,
  ComponentActions.POPOUT_CLOSE,
  ComponentActions.MODAL_CLOSE,
  ComponentActions.POPOUT_CLOSE_AFTER_MODALS,
] as const;

const isCloseKey = ({ key, altKey, ctrlKey, metaKey, shiftKey }: KeyboardEvent) =>
  !altKey && !ctrlKey && !metaKey && key === (shiftKey ? 'PageDown' : 'Escape');

// Like the client's key binding library, which listens on the window (bubble phase) and doesn't care
// whether the event's default was prevented.
export const createWindowDispatch = (view?: Window) => {
  const dispatcher = new ComponentDispatcher();
  view?.addEventListener('keydown', (event) => {
    if (!isCloseKey(event)) return;
    const action = ESCAPE_ACTIONS.find((name) => dispatcher.hasSubscribers(name));
    if (action == null) return;
    dispatcher.dispatch(action, event);
    // Like a keybind handler returning false.
    event.preventDefault();
    event.stopPropagation();
  });
  return dispatcher;
};

export const windowDispatch = createWindowDispatch(typeof window !== 'undefined' ? window : undefined);

export interface WindowContextValue {
  renderWindow: Window;
  windowDispatch: ComponentDispatcher;
}

export const WindowContext = createContext<WindowContextValue>({
  // The window in browsers; `window` itself would throw where there is none (server rendering).
  renderWindow: globalThis as unknown as Window,
  windowDispatch,
});

WindowContext.displayName = 'WindowContext';

// The window that a component is shown in, which isn't always the one its code runs in.
export const useRenderWindow = () => useContext(WindowContext).renderWindow;
