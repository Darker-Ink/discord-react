const LINE_HEIGHTS = { compact: 20, default: 24, cozy: 28 };

const CATEGORY_HEIGHT = 24;

/** In pixels. The list only draws the rows that are visible, so it needs them. */
export const getRowHeights = (density: keyof typeof LINE_HEIGHTS) => {
  const isCompact = density === 'compact';

  return {
    /** Has 4px of padding and 1px to the next row on both sides. */
    channel: LINE_HEIGHTS[density] + 10,

    category: CATEGORY_HEIGHT + (isCompact ? 8 : 16),
    listPadding: isCompact ? 16 : 24,
  };
};
