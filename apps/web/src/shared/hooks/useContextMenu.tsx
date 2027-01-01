import { FloatingLayer } from 'discord-mana';
import { useCallback, useState, type ComponentProps, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';

export interface ContextMenuProps {
  onClose: () => void;
}

interface ContextMenuOptions {
  /** On which side of the mouse it opens. */
  placement?: ComponentProps<typeof FloatingLayer>['placement'];
}

/** Where the mouse is, or the middle of the element when the menu is opened with the keyboard. */
const getMenuPoint = (event: MouseEvent<HTMLElement> | KeyboardEvent<HTMLElement>) => {
  if ('clientX' in event && (event.clientX > 0 || event.clientY > 0)) {
    return new DOMRect(event.clientX, event.clientY);
  }

  const { x, y, width, height } = event.currentTarget.getBoundingClientRect();

  return new DOMRect(x + width / 2, y + height / 2);
};

/**
 * Opens a menu on right click. Put `contextMenu` next to the element, not in it: React sends clicks in the menu to the
 * parents.
 */
export const useContextMenu = (
  renderMenu: (props: ContextMenuProps) => ReactNode,
  { placement = 'right-start' }: ContextMenuOptions = {},
) => {
  const [point, setPoint] = useState<DOMRect | null>(null);

  const openContextMenu = useCallback((event: MouseEvent<HTMLElement> | KeyboardEvent<HTMLElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setPoint(getMenuPoint(event));
  }, []);

  /** For a click that React doesn't know about. */
  const openContextMenuAt = useCallback((x: number, y: number) => setPoint(new DOMRect(x, y)), []);

  const onClose = useCallback(() => setPoint(null), []);

  const contextMenu = point && (
    <FloatingLayer
      open
      overrideTargetRect={point}
      placement={placement}
      crossAccessFlip={false}
      spacing={0}
      blockPointerEvents
      onOpenChange={onClose}
      renderLayer={() => renderMenu({ onClose })}
    >
      {() => null}
    </FloatingLayer>
  );

  return { openContextMenu, openContextMenuAt, contextMenu };
};
