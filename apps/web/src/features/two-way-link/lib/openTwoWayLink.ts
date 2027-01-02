import { twoWayLinkModals } from '@/features/two-way-link/modals';
import type { TwoWayPlatform } from './types';

const PLATFORMS: ReadonlySet<string> = new Set<TwoWayPlatform>(['crunchyroll', 'playstation', 'xbox']);

/** Whether an app of this platform gets access to Discord as well. */
export const isTwoWayPlatform = (type: string): type is TwoWayPlatform => PLATFORMS.has(type);

export const openTwoWayLink = (platform: TwoWayPlatform) => twoWayLinkModals.link.open({ platform });
