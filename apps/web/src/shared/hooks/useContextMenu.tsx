import { FloatingLayer } from 'discord-mana';
import { useCallback, useState, type MouseEvent, type ReactNode } from 'react';

export interface ContextMenuProps {
  onClose: () => void;
}

/** Where the mouse is, or the middle of the element when the menu is opened with the keyboard. */
const getMenuPoint = ({ clientX, clientY, currentTarget }: MouseEvent<HTMLElement>) => {
  if (clientX > 0 || clientY > 0) {
    return new DOMRect(clientX, clientY);
  }

  const { x, y, width, height } = currentTarget.getBoundingClientRect();

  return new DOMRect(x + width / 2, y + height / 2);
};

/**
 * Opens a menu on right click. Put `contextMenu` next to the element, not in it: React sends clicks in the menu to the
 * parents.
 */
export const useContextMenu = (renderMenu: (props: ContextMenuProps) => ReactNode) => {
  const [point, setPoint] = useState<DOMRect | null>(null);

  const openContextMenu = useCallback((event: MouseEvent<HTMLElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setPoint(getMenuPoint(event));
  }, []);

  const onClose = useCallback(() => setPoint(null), []);

  const contextMenu = point && (
    <FloatingLayer
      open
      overrideTargetRect={point}
      placement="right-start"
      crossAccessFlip={false}
      spacing={0}
      onOpenChange={onClose}
      renderLayer={() => renderMenu({ onClose })}
    >
      {() => null}
    </FloatingLayer>
  );

  return { openContextMenu, contextMenu };
};
