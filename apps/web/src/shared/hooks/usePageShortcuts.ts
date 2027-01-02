import { hasAnyModalOpen } from 'discord-mana';
import { useLocation } from 'wouter';
import { useShortcutTarget } from './useShortcutTarget';

/** The shortcuts for the next and the previous one go through these paths, and start again at the end. */
export const usePageShortcuts = (paths: string[], current: string) => {
  const [, navigate] = useLocation();

  const go = (step: number) => {
    const index = paths.indexOf(current) + step;
    const path = paths[index] ?? paths.at(index < 0 ? -1 : 0);

    if (path && !hasAnyModalOpen()) {
      navigate(path);
    }
  };

  useShortcutTarget('nextChannel', () => go(1));
  useShortcutTarget('previousChannel', () => go(-1));
};
