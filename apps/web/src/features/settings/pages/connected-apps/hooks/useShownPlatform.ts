import { isThemeDark, useThemeContext } from 'discord-mana';
import { getPlatform } from '@/features/settings/pages/connected-apps/lib/platforms';
import { useIsShiftHeld } from './useIsShiftHeld';

/** The name and the icon of a service. Holding Shift turns X back into Twitter, like in Discord. */
export const useShownPlatform = (type: string) => {
  const isShiftHeld = useIsShiftHeld();
  const { theme } = useThemeContext();
  const platform = getPlatform(type === 'twitter' && isShiftHeld ? 'twitter_legacy' : type);

  return {
    name: platform?.name ?? type,
    icon: isThemeDark(theme) ? platform?.darkIcon : platform?.lightIcon,
    isLegacy: platform?.isLegacy ?? false,
  };
};
