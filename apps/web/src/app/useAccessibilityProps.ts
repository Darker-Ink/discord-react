import { accessibility } from '@discord-react/settings';
import type { AppRootProps } from 'discord-mana';

/** What the accessibility settings change in the whole app. */
export const useAccessibilityProps = () =>
  ({
    fontSize: accessibility.use('fontSize'),
    saturation: accessibility.use('saturation'),
    desaturateUserColors: accessibility.use('desaturateUserColors'),
    reducedMotion: accessibility.use('reducedMotion'),
    highContrastMode: accessibility.use('highContrast'),
    syncForcedColors: accessibility.use('syncForcedColors'),
    alwaysShowLinkDecorations: accessibility.use('alwaysUnderlineLinks'),
    switchIconsEnabled: accessibility.use('switchIcons'),
    minToastDurationMs: accessibility.use('minToastDuration') * 1000,
    roleStyle: accessibility.use('roleStyle'),
  }) satisfies Partial<AppRootProps>;
