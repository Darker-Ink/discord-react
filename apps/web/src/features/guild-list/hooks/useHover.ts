import { useMemo, useState } from 'react';

export const useHover = () => {
  const [isHovered, setHovered] = useState(false);

  const hoverProps = useMemo(
    () => ({
      onMouseEnter: () => setHovered(true),
      onMouseLeave: () => setHovered(false),

      // The mouse doesn't leave while it drags.
      onDragEnd: () => setHovered(false),
    }),
    [],
  );

  return [isHovered, hoverProps] as const;
};
