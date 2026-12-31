export type NitroFeature = 'clientThemes';

/** Every Nitro lock goes through this. There's no login yet, so nothing is locked. */
export const useNitroFeature = (_feature: NitroFeature) => true;
