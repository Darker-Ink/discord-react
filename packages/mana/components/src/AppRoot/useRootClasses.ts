import { useLayoutEffect, useMemo, useRef } from 'react';
import { themeClassName, type Theme } from '@discord-mana/tokens';
import { useWindowFocused } from '../hooks/useWindowFocused';
import { useRenderWindow } from '../Popout/windowDispatch';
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
  /** In pixels. */
  fontSize?: number;
  alwaysShowLinkDecorations?: boolean;
  /** Also uses the saturation for colors people picked, like those of roles. */
  desaturateUserColors?: boolean;
}

const DEFAULT_FONT_SIZE = 16;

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
    fontSize = DEFAULT_FONT_SIZE,
    alwaysShowLinkDecorations = false,
    desaturateUserColors = false,
  }: RootClassOptions,
) => {
  const { document } = useRenderWindow();
  const variables = useMemo(
    () => ({
      'font-size': `${(fontSize / DEFAULT_FONT_SIZE) * 100}%`,
      '--saturation-factor': String(saturation),
      ...(clientTheme != null && getClientThemeVariables(clientTheme)),
    }),
    [saturation, clientTheme, fontSize],
  );
  useLayoutEffect(() => {
    const { style } = document.documentElement;
    for (const [name, value] of Object.entries(variables)) style.setProperty(name, value);
    return () => {
      for (const name of Object.keys(variables)) style.removeProperty(name);
    };
  }, [document, variables]);
  const focused = useWindowFocused();
  const className = [
    themeClassName(theme),
    `platform-${platform}`,
    `density-${density}`,
    `font-size-${fontSize}`,
    ...(fontSize > DEFAULT_FONT_SIZE ? ['a11y-font-scaled-up'] : []),
    ...(fontSize < DEFAULT_FONT_SIZE ? ['a11y-font-scaled-down'] : []),
    'visual-refresh',
    reducedMotion ? 'reduce-motion' : 'full-motion',
    ...(keyboardMode ? ['keyboard-mode'] : []),
    ...(mouseMode ? ['mouse-mode'] : []),
    'has-webkit-scrollbar',
    ...(focused ? ['app-focused'] : []),
    ...(alwaysShowLinkDecorations ? ['decorate-links'] : []),
    ...(desaturateUserColors ? ['desaturate-user-colors'] : []),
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
  }, [className, document]);
  useLayoutEffect(
    () => () => {
      document.documentElement.classList.remove(...appliedRef.current);
      appliedRef.current = [];
    },
    [document],
  );
  return { className, variables, focused };
};
