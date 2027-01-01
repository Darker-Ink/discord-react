import { useLayoutEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import { themeClassName, type Theme } from '@discord-mana/tokens';
import { getClientThemeClassName, getClientThemeVariables, type ClientTheme } from '../ClientTheme';

export type UIDensity = 'compact' | 'default' | 'cozy';

// A browser, or a desktop app that draws its own title bar.
export type Platform = 'web' | 'win' | 'osx' | 'linux';

export interface RootClassOptions {
  keyboardMode: boolean;
  mouseMode: boolean;
  reducedMotion: boolean;
  highContrastMode?: boolean;
  saturation?: number;
  density?: UIDensity;
  platform?: Platform;
  clientTheme?: ClientTheme | null;
}

const subscribeToWindowFocus = (onChange: () => void) => {
  window.addEventListener('focus', onChange);
  window.addEventListener('blur', onChange);
  return () => {
    window.removeEventListener('focus', onChange);
    window.removeEventListener('blur', onChange);
  };
};

// Whether this window has focus. Discord pauses ambient animations (spinners, for one) while it doesn't.
export const useWindowFocused = () =>
  useSyncExternalStore(
    subscribeToWindowFocus,
    () => document.hasFocus(),
    () => true,
  );

// Discord applies these to <html> in its RootElementContextProvider; tokens and component
// styles key off them (theme, density, motion, input mode, the visual refresh flag).
export const useRootClasses = (
  theme: Theme,
  {
    keyboardMode,
    mouseMode,
    reducedMotion,
    highContrastMode = false,
    saturation = 1,
    density = 'default',
    platform = 'web',
    clientTheme = null,
  }: RootClassOptions,
) => {
  const variables = useMemo(
    () => ({
      '--saturation-factor': String(saturation),
      ...(clientTheme != null && getClientThemeVariables(clientTheme)),
    }),
    [saturation, clientTheme],
  );
  useLayoutEffect(() => {
    const { style } = document.documentElement;
    for (const [name, value] of Object.entries(variables)) style.setProperty(name, value);
    return () => {
      for (const name of Object.keys(variables)) style.removeProperty(name);
    };
  }, [variables]);
  const focused = useWindowFocused();
  const className = [
    themeClassName(theme),
    `platform-${platform}`,
    `density-${density}`,
    'font-size-16',
    'visual-refresh',
    reducedMotion ? 'reduce-motion' : 'full-motion',
    ...(keyboardMode ? ['keyboard-mode'] : []),
    ...(mouseMode ? ['mouse-mode'] : []),
    'has-webkit-scrollbar',
    ...(focused ? ['app-focused'] : []),
    ...(saturation <= 0.4 ? ['low-saturation'] : []),
    ...(highContrastMode ? ['high-contrast-mode'] : []),
    ...(clientTheme != null ? [getClientThemeClassName(clientTheme)] : []),
  ].join(' ');
  // Only the changed ones are touched: without a class for a moment, every animation that needs it starts again.
  const appliedRef = useRef<string[]>([]);
  useLayoutEffect(() => {
    const { classList } = document.documentElement;
    const classes = className.split(' ');
    classList.remove(...appliedRef.current.filter((name) => !classes.includes(name)));
    classList.add(...classes);
    appliedRef.current = classes;
  }, [className]);
  useLayoutEffect(
    () => () => {
      document.documentElement.classList.remove(...appliedRef.current);
      appliedRef.current = [];
    },
    [],
  );
  return { className, variables, focused };
};
