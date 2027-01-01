import type { DesktopUpdates } from '@discord/core';
import { client } from '@/shared/lib/client';
import { updateStore } from './updateStore';

/** The app downloads updates by itself, and looks for them whenever it connects. */
export const startDesktopUpdates = (updates: DesktopUpdates) => {
  updates.onChange((state) => updateStore.setState({ state }));
  client.subscribe('READY', updates.check);
};
