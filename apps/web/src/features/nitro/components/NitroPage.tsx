import { NitroType } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { NitroOffer } from './marketing/NitroOffer';
import { OwnNitro } from './subscriber/OwnNitro';

/** What someone with Nitro has, or what it is for everyone else. Nothing is bought here. */
export const NitroPage = () => {
  const hasNitro = useClientStore('currentUser', ({ user }) => user?.premium_type === NitroType.Nitro);

  return hasNitro ? <OwnNitro /> : <NitroOffer />;
};
