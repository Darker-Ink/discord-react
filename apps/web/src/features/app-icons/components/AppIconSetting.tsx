import { useNitroFeature } from '@/shared/hooks/useNitroFeature';
import { AppIconSwatches } from './AppIconSwatches';

/** In the settings. Without Nitro they can only be tried out in the panel. */
export const AppIconSetting = () => <AppIconSwatches isLocked={!useNitroFeature('appIcons')} />;
