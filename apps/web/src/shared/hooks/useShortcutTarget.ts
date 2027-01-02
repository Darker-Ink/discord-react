import { useRenderWindow } from 'discord-mana';
import { useEffect, useEffectEvent } from 'react';
import type { ShortcutId } from '@/shared/lib/shortcutKeys';
import { addShortcutTarget } from '@/shared/lib/shortcutTargets';

/** What a shortcut does while this is on the screen. */
export const useShortcutTarget = (
  id: ShortcutId,
  onPress: (event: KeyboardEvent) => boolean | void,
  isEnabled = true,
) => {
  const view = useRenderWindow();
  const run = useEffectEvent(onPress);

  useEffect(() => (isEnabled ? addShortcutTarget(id, { view, run }) : undefined), [id, view, isEnabled]);
};
