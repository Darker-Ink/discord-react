import { useLayoutEffect, useRef, useState } from 'react';

/**
 * Lets a section's text flow around its accessory, like the client: an invisible box of the accessory's size floats
 * next to the text, and another one keeps the section wide enough for both on one line.
 */
export const useAccessoryWrap = (hasAccessory: boolean, content: unknown) => {
  const textRef = useRef<HTMLDivElement>(null);
  const accessoryRef = useRef<HTMLDivElement>(null);
  const spaceRef = useRef<HTMLDivElement>(null);
  const sizerRef = useRef<HTMLDivElement>(null);
  const [textFits, setTextFits] = useState(false);

  useLayoutEffect(() => {
    const [text, accessory, space, sizer] = [textRef, accessoryRef, spaceRef, sizerRef].map(({ current }) => current);
    if (!hasAccessory || text == null || accessory == null || space == null || sizer == null) return;
    let last: DOMRect | null = null;
    let textWidth = 0;

    const measure = () => {
      const { width, height } = accessory.getBoundingClientRect();
      const accessoryWidth = Math.ceil(width);
      const accessoryHeight = Math.ceil(height);
      space.style.width = `${accessoryWidth}px`;
      space.style.height = `${accessoryHeight}px`;

      const rect = text.getBoundingClientRect();
      // Its width without line breaks changes only with the text itself.
      if (last == null || (rect.width === last.width && rect.height !== last.height)) {
        text.style.flex = 'none';
        text.style.width = 'max-content';
        textWidth = Math.ceil(text.getBoundingClientRect().width);
        text.style.removeProperty('width');
        text.style.removeProperty('flex');
      }
      last = rect;

      const gap = parseFloat(getComputedStyle(space).marginInlineStart);
      sizer.style.width = `${textWidth + gap + accessoryWidth}px`;
      setTextFits(text.getBoundingClientRect().height <= accessoryHeight);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(text);
    observer.observe(accessory);
    return () => observer.disconnect();
  }, [hasAccessory, content]);

  return { textRef, accessoryRef, spaceRef, sizerRef, textFits };
};
