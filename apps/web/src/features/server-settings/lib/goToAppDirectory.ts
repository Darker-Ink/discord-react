import { openApps } from '@/features/discovery';
import { closeLayer } from '@/features/settings';

export const goToAppDirectory = () => {
  closeLayer();
  openApps();
};
