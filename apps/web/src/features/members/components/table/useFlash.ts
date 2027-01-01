import { useEffect, useRef } from 'react';

const FLASH: Keyframe[] = [
  { backgroundColor: 'transparent', offset: 0 },
  { backgroundColor: 'rgb(88 101 242 / 0.15)', offset: 0.05 },
  { backgroundColor: 'rgb(88 101 242 / 0.15)', offset: 0.15 },
  { backgroundColor: 'transparent', offset: 1 },
];

const FLASH_TIME = 2300;

/** Lights the element up for a moment when the value changes. */
export const useFlash = <Target extends HTMLElement>(value: unknown) => {
  const ref = useRef<Target>(null);
  const previous = useRef(value);

  useEffect(() => {
    const isChange = previous.current && value && JSON.stringify(previous.current) !== JSON.stringify(value);

    previous.current = value;

    if (isChange) {
      ref.current?.animate(FLASH, FLASH_TIME);
    }
  }, [value]);

  return ref;
};
