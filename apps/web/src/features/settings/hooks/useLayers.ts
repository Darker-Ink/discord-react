import { useStore } from 'zustand';
import { layersStore } from '@/features/settings/lib/layer/layers';

export const useLayers = () => useStore(layersStore, ({ layers }) => layers);
