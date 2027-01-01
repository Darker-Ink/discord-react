import { messages, names } from '@discord/settings';
import type { Decorations } from 'discord-mana';
import { useMemo } from 'react';

/** What the settings leave of the decorations on names, roles and messages. */
export const useShownDecorations = (): Decorations => {
  const nameFonts = names.use('fonts');
  const nameEffects = names.use('effects');
  const roleIcons = names.use('roleIcons');
  const roleGradients = names.use('roleGradients');
  const superReactions = messages.use('superReactions');
  const jumboEmoji = messages.use('jumboEmoji');

  return useMemo(
    () => ({ nameFonts, nameEffects, roleIcons, roleGradients, superReactions, jumboEmoji }),
    [nameFonts, nameEffects, roleIcons, roleGradients, superReactions, jumboEmoji],
  );
};
