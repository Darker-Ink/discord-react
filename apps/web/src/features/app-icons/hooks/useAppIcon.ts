import { appearance } from '@discord/settings';
import { useStore } from 'zustand';
import { useNitroFeature } from '@/shared/hooks/useNitroFeature';
import { iconPreviewStore } from '@/features/app-icons/lib/appIcon';
import { APP_ICONS } from '@/features/app-icons/lib/icons';

/** The icon to show, which is the default one without Nitro. */
export const useAppIcon = () => {
  const isAllowed = useNitroFeature('appIcons');
  const saved = appearance.use('appIcon');
  const { id: preview } = useStore(iconPreviewStore);
  const id = preview ?? (isAllowed ? saved : undefined);

  return APP_ICONS.find((icon) => icon.id === id) ?? APP_ICONS[0];
};
