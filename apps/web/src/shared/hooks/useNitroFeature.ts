/** Things that Discord only offers with Nitro. */
export type NitroFeature = 'clientThemes';

/**
 * Whether a Nitro feature can be used. Everything that locks one asks here, so this is the only place that has to know
 * about accounts. There's no account yet, so for now nothing is locked.
 */
export const useNitroFeature = (_feature: NitroFeature) => true;
