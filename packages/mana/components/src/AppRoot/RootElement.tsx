import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { Theme } from '@discord-mana/tokens';
import { AccessibilityPreferencesContext } from '../AccessibilityPreferences';
import type { ClientTheme } from '../ClientTheme';
import { useRenderWindow } from '../Popout/windowDispatch';
import { RootElementContext } from '../RootElementContext';
import { useJumpSectionKeys } from '../Dialog/jumpSection';
import { useKeyboardModeKeys, useMouseMode, type KeyboardMode } from './inputModes';
import { useRootClasses, type Platform, type UIDensity } from './useRootClasses';

// What the app looks like, for all of its windows.
export interface RootLook {
  theme: Theme;
  clientTheme: ClientTheme | null;
  saturation: number;
  density: UIDensity;
  platform: Platform;
  fontSize: number;
  desaturateUserColors: boolean;
  keyboardMode: KeyboardMode;
}

export const RootLookContext = createContext<RootLook | null>(null);

RootLookContext.displayName = 'RootLookContext';

export interface RootElementProps {
  look: RootLook;
  children: ReactNode;
}

// Puts the look of the app on the <html> of the window around it.
export const RootElement = ({ look, children }: RootElementProps) => {
  const { theme, clientTheme, saturation, density, platform, fontSize, desaturateUserColors, keyboardMode } = look;
  const { document } = useRenderWindow();

  useKeyboardModeKeys(keyboardMode);
  useJumpSectionKeys();

  const { reducedMotion, keyboardModeEnabled, highContrastModeEnabled, alwaysShowLinkDecorations } = useContext(
    AccessibilityPreferencesContext,
  );
  const { className, variables, focused } = useRootClasses(theme, {
    keyboardMode: keyboardModeEnabled,
    mouseMode: useMouseMode(),
    reducedMotion: reducedMotion.enabled,
    highContrastMode: highContrastModeEnabled,
    saturation,
    density,
    platform,
    clientTheme,
    fontSize,
    alwaysShowLinkDecorations,
    desaturateUserColors,
  });
  const lang = document != null ? document.documentElement.lang : '';
  const style = Object.entries(variables)
    .map(([name, value]) => `${name}: ${value}`)
    .join('; ');
  const value = useMemo(() => ({ lang, style, className, focused }), [lang, style, className, focused]);
  return <RootElementContext.Provider value={value}>{children}</RootElementContext.Provider>;
};

RootElement.displayName = 'RootElement';
