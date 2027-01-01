import { getUserSetting } from '@discord/core';
import { appearance } from '@discord/settings';
import { ThemeTypes } from 'discord-mana';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useClientTheme } from './useClientTheme';

/** Ash when the user wants a dark sidebar in the light theme. Undefined leaves the theme as it is. */
export const useSidebarTheme = () => {
  const isDark = useClientStore('userSettings', ({ settings }) => getUserSetting(settings, 'darkSidebar'));
  const isLight = appearance.use('theme') === 'light';
  const hasClientTheme = useClientTheme() !== null;

  return isDark && isLight && !hasClientTheme ? ThemeTypes.ASH : undefined;
};
