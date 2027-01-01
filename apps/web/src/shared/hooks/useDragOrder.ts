import { useState } from 'react';

/** For a list whose items move to their new place while one of them is dragged over it. */
export const useDragOrder = <Item>(items: Item[], onChange: (items: Item[]) => void) => {
  const [draggedIndex, setDraggedIndex] = useState<number>();

  const getDragProps = (index: number) => ({
    onDragStart: () => setDraggedIndex(index),
    onDragEnd: () => setDraggedIndex(undefined),

    onDragOver: () => {
      if (draggedIndex !== undefined && draggedIndex !== index) {
        onChange(items.toSpliced(draggedIndex, 1).toSpliced(index, 0, items[draggedIndex]));
        setDraggedIndex(index);
      }
    },
  });

  return { draggedIndex, getDragProps };
};
