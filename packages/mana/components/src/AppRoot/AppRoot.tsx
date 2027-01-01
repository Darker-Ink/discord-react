import { useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ThemeTypes, type Theme } from '@discord-mana/tokens';
import {
  AccessibilityPreferencesContext,
  AccessibilityPreferencesProvider,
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
import { RootElementContext } from '../RootElementContext';
import { ThemeContextProvider } from '../Theme';
import { AppToastContainer } from '../Toast';
import { useRootClasses, type Platform, type UIDensity } from './useRootClasses';

// Keys that switch Discord into keyboard mode (focus rings on). Outside text fields only Tab does.
const NAVIGATION_KEYS = new Set(['Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'F6']);

const TEXT_INPUT_TYPES = new Set(
  'text password number date datetime-local time week month email search tel url'.split(' '),
);

const isTextField = (element: Element | null) =>
  (element instanceof HTMLInputElement && TEXT_INPUT_TYPES.has(element.type)) ||
  element instanceof HTMLTextAreaElement ||
  (element instanceof HTMLElement && element.isContentEditable);

// Mirrors the client's keyboard-mode listener: navigation keys turn it on, any mouse press turns it off.
const useKeyboardMode = (isFirstTabMoving: boolean) => {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const isTyping = isTextField(document.activeElement);

      if (event.ctrlKey || event.altKey || event.metaKey) return;
      if (event.key !== 'Tab' && (event.shiftKey || isTyping)) return;
      if (!NAVIGATION_KEYS.has(event.key)) return;

      setEnabled(true);

      // The first Tab in a text field only shows the ring around it, so that people see where they start.
      if (isTyping && !isFirstTabMoving) event.preventDefault();
    };

    const onMouseDown = () => setEnabled(false);

    // Not while capturing: keys that a slider or a menu keeps for itself don't count.
    if (enabled) window.addEventListener('mousedown', onMouseDown);
    else window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onMouseDown);
    };
  }, [enabled, isFirstTabMoving]);

  useEffect(() => {
    FocusRingManager.setRingsEnabled(enabled);
    if (enabled) FocusRingManager.enableAnimationTracking();
    else FocusRingManager.disableAnimationTracking();
  }, [enabled]);
  return enabled;
};

const MODIFIER_KEYS = new Set(['Shift', 'Alt', 'Meta', 'Control']);

// Moving the mouse turns this on, and typing turns it off. Some hover styles only count while it's on.
const useMouseMode = () => {
  const [enabled, setEnabled] = useState(false);

  useLayoutEffect(() => {
    const onMouseMove = () => setEnabled(true);

    const onKeyUp = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.altKey || event.shiftKey || event.metaKey || MODIFIER_KEYS.has(event.key)) return;

      setEnabled(false);
    };

    if (enabled) window.addEventListener('keyup', onKeyUp);
    else window.addEventListener('mousemove', onMouseMove);

    return () => {
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, [enabled]);

  return enabled;
};

const RootElement = ({
  theme,
  clientTheme,
  saturation,
  density,
  platform,
  fontSize,
  desaturateUserColors,
  children,
}: {
  theme: Theme;
  clientTheme: ClientTheme | null;
  saturation: number;
  density: UIDensity;
  platform: Platform;
  fontSize: number;
  desaturateUserColors: boolean;
  children: ReactNode;
}) => {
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
  const lang = typeof document !== 'undefined' ? document.documentElement.lang : '';
  const style = Object.entries(variables)
    .map(([name, value]) => `${name}: ${value}`)
    .join('; ');
  const value = useMemo(() => ({ lang, style, className, focused }), [lang, style, className, focused]);
  return <RootElementContext.Provider value={value}>{children}</RootElementContext.Provider>;
};

RootElement.displayName = 'RootElement';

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
  const keyboardMode = useKeyboardMode(isFirstTabMoving);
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
      keyboardModeEnabled={keyboardMode}
      prefersReducedMotion={reducedMotion}
      highContrastModeEnabled={highContrastMode}
      switchIconsEnabled={switchIconsEnabled}
      syncForcedColors={syncForcedColors}
      alwaysShowLinkDecorations={alwaysShowLinkDecorations}
      minToastDurationMs={minToastDurationMs}
      roleStyle={roleStyle}
    >
      <ManaContextProvider value={manaContext}>
        <ThemeContextProvider theme={theme}>
          <RootElement
            theme={theme}
            clientTheme={clientTheme}
            saturation={saturation}
            density={density}
            platform={platform}
            fontSize={fontSize}
            desaturateUserColors={desaturateUserColors}
          >
            <FocusRingScope containerRef={bodyRef}>
              <MaskLibrary />
              <FocusGuard />
              <ModalLayerRoot>{children}</ModalLayerRoot>
              <AppToastContainer appContext="APP" />
              <FocusGuard />
            </FocusRingScope>
          </RootElement>
        </ThemeContextProvider>
      </ManaContextProvider>
    </AccessibilityPreferencesProvider>
  );
};

AppRoot.displayName = 'AppRoot';
