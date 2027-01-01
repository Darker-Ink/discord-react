import { hasNitroFeature } from '@discord/core';
import { appearance } from '@discord/settings';
import { createStore } from 'zustand/vanilla';
import { client } from '@/shared/lib/client';
import { closeSettings } from '@/features/settings';
import { closeCustomizePanel, openCustomizePanel } from '@/shared/lib/customizePanel';
import { DEFAULT_ICON_ID } from './icons';

/** One that the account can't keep. It shows until the panel closes. */
export const iconPreviewStore = createStore<{ id: string | null }>(() => ({ id: null }));

export const resetIconPreview = () => iconPreviewStore.setState({ id: null });

export const openAppIconPanel = () => {
  openCustomizePanel('app-icon');
  closeSettings();
};

export const closeIconPanel = () => {
  resetIconPreview();
  closeCustomizePanel();
};

export const pickAppIcon = (id: string) => {
  const canKeep = id === DEFAULT_ICON_ID || hasNitroFeature(client.stores.currentUser.getState().user, 'appIcons');

  if (canKeep) {
    resetIconPreview();
    appearance.set('appIcon', id);
  } else {
    iconPreviewStore.setState({ id });
  }
};
