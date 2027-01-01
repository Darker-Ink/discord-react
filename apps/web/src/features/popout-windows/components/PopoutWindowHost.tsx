import { WindowRoot } from 'discord-mana';
import { createPortal } from 'react-dom';
import { usePopoutWindows } from '@/features/popout-windows/lib/popoutWindows';
import { ErrorBoundary } from '@/shared/components/ErrorBoundary';

/** What's in the windows that the app opened. It's rendered here, in the app's own window, so that it shares everything. */
export const PopoutWindowHost = () =>
  Object.values(usePopoutWindows()).map(
    ({ key, kind, view, root, render }) =>
      root &&
      createPortal(
        <ErrorBoundary fallback={null}>
          <WindowRoot view={view} appContext={kind === 'tile' ? 'CALL_TILE_POPOUT' : 'POPOUT'}>
            {render()}
          </WindowRoot>
        </ErrorBoundary>,
        root,
        key,
      ),
  );
