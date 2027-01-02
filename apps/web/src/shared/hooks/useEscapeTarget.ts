import { useRenderWindow } from 'discord-mana';
import { useEffect, useEffectEvent } from 'react';
import { addEscapeTarget } from '@/shared/lib/escapeTargets';

/** Runs for Escape wherever the focus is. `isFirst` is for what goes before open menus and modals. */
export const useEscapeTarget = (onEscape: () => void, { isFirst = false } = {}) => {
  const view = useRenderWindow();
  const close = useEffectEvent(onEscape);

  useEffect(() => addEscapeTarget({ view, close, isFirst }), [view, isFirst]);
};
