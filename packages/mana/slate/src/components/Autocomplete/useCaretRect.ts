import { useRenderWindow } from '@discord-mana/components';
import { useCallback, useEffect, useState } from 'react';

const findQueryStart = (document: Document, queryLength: number) => {
  const selection = document.getSelection();
  const caret = selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;

  if (caret == null || caret.startContainer.nodeType !== Node.TEXT_NODE) {
    return null;
  }

  const start = document.createRange();
  const offset = Math.max(caret.startOffset - queryLength, 0);

  start.setStart(caret.startContainer, offset);
  start.setEnd(caret.startContainer, offset);

  return start.getBoundingClientRect();
};

/**
 * Where the text starts that suggestions are for, to open them there. Null while there's nothing to suggest, and when
 * they don't belong to a place in the text.
 */
export const useCaretRect = (queryLength: number | null, editorHeight: number) => {
  const { document } = useRenderWindow();
  const [rect, setRect] = useState<DOMRect | null>(null);

  const update = useCallback(() => {
    const next = queryLength == null ? null : findQueryStart(document, queryLength);

    // A caret that isn't drawn yet has no height.
    if (next?.height !== 0) {
      setRect(next);
    }
  }, [document, queryLength]);

  useEffect(() => {
    document.addEventListener('selectionchange', update);

    return () => document.removeEventListener('selectionchange', update);
  }, [document, update]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- measures what was just drawn.
  useEffect(update, [update, editorHeight]);

  return rect;
};
