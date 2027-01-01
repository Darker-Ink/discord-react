import { SECOND, type TypingStyle } from '@discord/core';
import { useEffect, useRef } from 'react';
import { saveTypingStyle } from '@/features/typing-indicator/lib/saveTypingStyle';
import { isSameStyle } from '@/features/typing-indicator/lib/typingStyle';

const DELAY = 2 * SECOND;

/** Saves the style a moment after the last change, or when the settings are closed. */
export const useAutosave = (style: TypingStyle, canSave: boolean) => {
  const savedRef = useRef(style);
  const styleRef = useRef(style);

  useEffect(() => {
    styleRef.current = style;
  }, [style]);

  const key = JSON.stringify(style);

  useEffect(() => {
    if (!canSave) {
      return;
    }

    const save = () => {
      if (!isSameStyle(styleRef.current, savedRef.current)) {
        savedRef.current = styleRef.current;
        void saveTypingStyle(styleRef.current);
      }
    };

    const timer = setTimeout(save, DELAY);

    return () => clearTimeout(timer);
  }, [key, canSave]);

  useEffect(
    () => () => {
      if (canSave && !isSameStyle(styleRef.current, savedRef.current)) {
        void saveTypingStyle(styleRef.current);
      }
    },
    [canSave],
  );
};
