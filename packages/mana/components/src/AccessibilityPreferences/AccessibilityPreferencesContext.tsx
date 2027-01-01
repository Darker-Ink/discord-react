import { createContext } from 'react';

// The user's preference: follow the OS ('auto') or force one way.
export type ReducedMotionSetting = 'auto' | 'reduce' | 'no-preference';
export type ForcedColorsValue = 'active' | 'none';

/** Role colors in names, as a dot next to them, or not at all. */
export type RoleStyle = 'username' | 'dot' | 'hidden';

export interface AccessibilityPreferences {
  reducedMotion: { enabled: boolean; rawValue: ReducedMotionSetting };
  prefersCrossfades: boolean;
  forcedColors: { enabled: boolean; rawValue: ForcedColorsValue };
  alwaysShowLinkDecorations: boolean;
  highContrastModeEnabled: boolean;
  keyboardModeEnabled: boolean;
  switchIconsEnabled: boolean;
  minToastDurationMs: number;
  roleStyle: RoleStyle;
}

export const AccessibilityPreferencesContext = createContext<AccessibilityPreferences>({
  reducedMotion: { enabled: false, rawValue: 'no-preference' },
  prefersCrossfades: false,
  forcedColors: { enabled: false, rawValue: 'none' },
  alwaysShowLinkDecorations: false,
  highContrastModeEnabled: false,
  keyboardModeEnabled: true,
  switchIconsEnabled: false,
  minToastDurationMs: 0,
  roleStyle: 'username',
});

/** Turns keyboard mode on and off, for what keeps its keys for itself. */
export const SetKeyboardModeContext = createContext<(enabled: boolean) => void>(() => {});

SetKeyboardModeContext.displayName = 'SetKeyboardModeContext';

AccessibilityPreferencesContext.displayName = 'AccessibilityPreferencesContext';
