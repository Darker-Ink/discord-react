import { getUserSetting, UIDensity } from '@discord-react/core';
import { useClientStore } from './useClientStore';

/** How much space there is between rows, like channels and people. */
export const useDensity = () => {
  const density = useClientStore('userSettings', ({ settings }) => getUserSetting(settings, 'uiDensity'));

  switch (density) {
    case UIDensity.UI_DENSITY_COMPACT:
      return 'compact';

    case UIDensity.UI_DENSITY_COZY:
      return 'cozy';

    default:
      return 'default';
  }
};
