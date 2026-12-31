import { hasNitroFeature, type NitroFeature } from '@discord-react/core';
import { useClientStore } from './useClientStore';

/** Every Nitro lock goes through this. Hide or disable the thing, never advertise Nitro. */
export const useNitroFeature = (feature: NitroFeature) => {
  return useClientStore('currentUser', ({ user }) => hasNitroFeature(user, feature));
};
