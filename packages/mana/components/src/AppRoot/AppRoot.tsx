import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ThemeTypes, type Theme } from '@discord-mana/tokens';
import {
  AccessibilityPreferencesProvider,
  SetKeyboardModeContext,
  type RoleStyle,
  type ReducedMotionSetting,
} from '../AccessibilityPreferences';
import type { ClientTheme } from '../ClientTheme';
import { FocusGuard } from '../focus-layers/useFocusLock';
import { FocusRingManager, FocusRingScope } from '../FocusRing';
// Not in FocusRing's index, which bundlers leave out because it only exports things again.
import '../FocusRing/focusRings.css';
import { appLayerContext } from '../Layer';
import { DEFAULT_MANA_CONTEXT, ManaContextProvider, type ManaContextValue } from '../ManaContext';
import { MaskLibrary } from '../Mask';
import { ModalLayerRoot } from '../ModalStack';
import { ThemeContextProvider } from '../Theme';
import { AppToastContainer } from '../Toast';
import { RootElement, RootLookContext, type RootLook } from './RootElement';
import type { Platform, UIDensity } from './useRootClasses';

export interface AppRootProps {
  theme?: Theme;
  /** A color or custom theme. Its own `theme` wins over `theme`. */
  clientTheme?: ClientTheme | null;
  /** Follow the OS ('auto') or force reduced motion on or off. */
  reducedMotion?: ReducedMotionSetting;
  highContrastMode?: boolean;
  /** Color saturation, 0 to 1. */
  saturation?: number;
  density?: UIDensity;
  platform?: Platform;
  /** For forms: the first Tab in a text field goes on to the next one, and doesn't only show where the focus is. */
  isFirstTabMoving?: boolean;
  /** On/off indicators in switches. */
  switchIconsEnabled?: boolean;
  /** Follow the contrast theme of the OS. */
  syncForcedColors?: boolean;
  alwaysShowLinkDecorations?: boolean;
  minToastDurationMs?: number;
  /** Of text that can be resized, in pixels. */
  fontSize?: number;
  desaturateUserColors?: boolean;
  /** How role colors show where a component isn't told. */
  roleStyle?: RoleStyle;
  /** Merged over the Mana context AppRoot provides (strings, locale, dynamic graphic components…). */
  manaContext?: Partial<ManaContextValue>;
  children?: ReactNode;
}

// The providers Discord's client puts around everything it renders: accessibility settings, the
// Mana context (strings, theme), the theme context, the <html> classes components style against,
// a focus ring scope over the whole document and the layers overlays render in (with the modal
// stack and the app's toasts). Wrap an app in it once, at the root.
export const AppRoot = ({
  theme: baseTheme = ThemeTypes.DARK,
  clientTheme = null,
  reducedMotion = 'auto',
  highContrastMode = false,
  saturation = 1,
  density = 'default',
  platform = 'web',
  isFirstTabMoving = false,
  switchIconsEnabled = false,
  syncForcedColors,
  alwaysShowLinkDecorations,
  minToastDurationMs,
  fontSize = 16,
  desaturateUserColors = false,
  roleStyle,
  manaContext: manaContextOverrides,
  children,
}: AppRootProps) => {
  const theme = clientTheme?.theme ?? baseTheme;
  const [isKeyboardMode, setKeyboardMode] = useState(false);
  const look = useMemo<RootLook>(
    () => ({
      theme,
      clientTheme,
      saturation,
      density,
      platform,
      fontSize,
      desaturateUserColors,
      keyboardMode: { enabled: isKeyboardMode, setEnabled: setKeyboardMode, isFirstTabMoving },
    }),
    [
      theme,
      clientTheme,
      saturation,
      density,
      platform,
      fontSize,
      desaturateUserColors,
      isKeyboardMode,
      isFirstTabMoving,
    ],
  );

  useEffect(() => {
    FocusRingManager.setRingsEnabled(isKeyboardMode);
    if (isKeyboardMode) FocusRingManager.enableAnimationTracking();
    else FocusRingManager.disableAnimationTracking();
  }, [isKeyboardMode]);

  // No document when rendering on a server.
  const bodyRef = useRef<Element | null>(typeof document !== 'undefined' ? document.body : null);
  const manaContext = useMemo(
    () => ({
      ...DEFAULT_MANA_CONTEXT,
      theme,
      saturation,
      defaultLayerContext: appLayerContext,
      ...manaContextOverrides,
    }),
    [theme, saturation, manaContextOverrides],
  );
  return (
    <AccessibilityPreferencesProvider
      keyboardModeEnabled={isKeyboardMode}
      prefersReducedMotion={reducedMotion}
      highContrastModeEnabled={highContrastMode}
      switchIconsEnabled={switchIconsEnabled}
      syncForcedColors={syncForcedColors}
      alwaysShowLinkDecorations={alwaysShowLinkDecorations}
      minToastDurationMs={minToastDurationMs}
      roleStyle={roleStyle}
    >
      <SetKeyboardModeContext.Provider value={setKeyboardMode}>
        <ManaContextProvider value={manaContext}>
          <ThemeContextProvider theme={theme}>
            <RootElement look={look}>
              <FocusRingScope containerRef={bodyRef}>
                <MaskLibrary />
                <FocusGuard />
                <ModalLayerRoot>
                  <RootLookContext.Provider value={look}>{children}</RootLookContext.Provider>
                </ModalLayerRoot>
                <AppToastContainer appContext="APP" />
                <FocusGuard />
              </FocusRingScope>
            </RootElement>
          </ThemeContextProvider>
        </ManaContextProvider>
      </SetKeyboardModeContext.Provider>
    </AccessibilityPreferencesProvider>
  );
};

AppRoot.displayName = 'AppRoot';
