import { useContext, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { PopoverPortalProvider } from '../FloatingLayer';
import { FocusGuard } from '../focus-layers/useFocusLock';
import { FocusRingScope } from '../FocusRing';
import { MaskLibrary } from '../Mask';
import { closeAllModalsInContext, ModalLayerRoot, POPOUT_MODAL_CONTEXT } from '../ModalStack';
import { createWindowDispatch, WindowContext } from '../Popout/windowDispatch';
import { AppToastContainer, type ToastAppContext } from '../Toast';
import { addWindow } from './openWindows';
import { RootElement, RootLookContext } from './RootElement';

export interface WindowRootProps {
  // Another window that the app opened, and that `children` are rendered into with a portal.
  view: Window;
  // Only a POPOUT shows modals. Those that are opened from a CALL_TILE_POPOUT show in the app's own window.
  appContext: Extract<ToastAppContext, 'POPOUT' | 'CALL_TILE_POPOUT'>;
  children?: ReactNode;
}

// What AppRoot puts around an app, for another window of the same app. Render it inside AppRoot, which it gets the
// look and the settings from: menus, tooltips, modals, toasts and keys then work in that window.
export const WindowRoot = ({ view, appContext, children }: WindowRootProps) => {
  const look = useContext(RootLookContext);
  const bodyRef = useRef<Element>(view.document.body);
  const windowContext = useMemo(() => ({ renderWindow: view, windowDispatch: createWindowDispatch(view) }), [view]);
  const hasModals = appContext === 'POPOUT';

  useEffect(() => addWindow(view, appContext), [view, appContext]);
  useEffect(() => (hasModals ? () => closeAllModalsInContext(POPOUT_MODAL_CONTEXT) : undefined), [hasModals]);

  if (look == null) throw Error('WindowRoot must be used within an AppRoot');

  return (
    <WindowContext.Provider value={windowContext}>
      <RootElement look={look}>
        <FocusRingScope containerRef={bodyRef}>
          <MaskLibrary />
          <FocusGuard />
          <PopoverPortalProvider>
            <ModalLayerRoot contextKey={hasModals ? POPOUT_MODAL_CONTEXT : null}>{children}</ModalLayerRoot>
          </PopoverPortalProvider>
          <AppToastContainer appContext={appContext} />
          <FocusGuard />
        </FocusRingScope>
      </RootElement>
    </WindowContext.Provider>
  );
};

WindowRoot.displayName = 'WindowRoot';
