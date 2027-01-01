import { useLayoutEffect, useRef, useState } from 'react';

/** In px, for the dots. */
const RESERVED = 56;

/** Whether a text fits in its line, for a shorter one in a narrow window. */
export const useTextFit = () => {
  const roomRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const [fits, setFits] = useState(true);

  useLayoutEffect(() => {
    const { current: room } = roomRef;
    const { current: text } = textRef;

    if (!room || !text) {
      return;
    }

    const measure = () => setFits(text.scrollWidth + RESERVED <= room.getBoundingClientRect().width);
    const observer = new ResizeObserver(measure);

    measure();
    observer.observe(room);
    observer.observe(text);

    return () => observer.disconnect();
  }, []);

  return { roomRef, textRef, fits };
};
