import { useClientStore } from '@/shared/hooks/useClientStore';

export const useStreamSettings = () => useClientStore('streamSettings', ({ settings }) => settings);
