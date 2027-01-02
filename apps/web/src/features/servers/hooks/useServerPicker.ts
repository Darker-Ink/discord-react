import { useEffect } from 'react';
import { continuePicking } from '@/features/servers/lib/openPicker';

/** For the screens that have the button. */
export const useServerPicker = () => useEffect(continuePicking, []);
