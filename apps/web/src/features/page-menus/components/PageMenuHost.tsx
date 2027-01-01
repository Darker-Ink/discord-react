import { useEffect, useEffectEvent, useState } from 'react';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { getPageTarget, getSelectedText } from '@/features/page-menus/lib/getPageTarget';
import { waitForSpelling } from '@/features/page-menus/lib/spelling';
import { PageMenu, type PageMenuProps } from './PageMenu';

type ShownMenu = Omit<PageMenuProps, 'onClose'>;

const NO_RESULT = { word: '', corrections: [] };

/** Opens a menu on a right click that nothing else answers. In a browser that's the menu of the browser. */
export const PageMenuHost = () => {
  const [shown, setShown] = useState<ShownMenu | null>(null);

  const { openContextMenuAt, contextMenu } = useContextMenu(
    ({ onClose }) => shown && <PageMenu {...shown} onClose={onClose} />,
  );

  const answer = useEffectEvent(async (event: MouseEvent) => {
    if (event.defaultPrevented || !(event.target instanceof Element)) {
      return;
    }

    const target = getPageTarget(event.target);

    if (!target) {
      event.preventDefault();
    }

    if (!target || !window.desktop) {
      return;
    }

    const { clientX, clientY } = event;
    const selection = getSelectedText(event.target);

    // The spelling is only checked for clicks that go on to the browser. The desktop app shows no menu of its own.
    const result = target.kind === 'field' ? await waitForSpelling() : NO_RESULT;

    setShown({ target, selection, result });
    openContextMenuAt(clientX, clientY);
  });

  useEffect(() => {
    const listener = (event: MouseEvent) => void answer(event);

    document.addEventListener('contextmenu', listener);

    return () => document.removeEventListener('contextmenu', listener);
  }, []);

  return contextMenu;
};
