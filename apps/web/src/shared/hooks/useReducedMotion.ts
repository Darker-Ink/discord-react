import { accessibility } from '@discord/settings';
import { useSyncExternalStore } from 'react';

const systemSetting = matchMedia('(prefers-reduced-motion: reduce)');

const watchSystem = (onChange: () => void) => {
  systemSetting.addEventListener('change', onChange);

  return () => systemSetting.removeEventListener('change', onChange);
};

/** For outside of discord-mana's AppRoot, which has it in a context. */
export const useReducedMotion = () => {
  const setting = accessibility.use('reducedMotion');
  const isReducedBySystem = useSyncExternalStore(watchSystem, () => systemSetting.matches);

  return setting === 'auto' ? isReducedBySystem : setting === 'reduce';
};
