import { useClientStore } from '@/shared/hooks/useClientStore';

/** What Discord thinks of the account. Undefined until it answered, and after it couldn't. */
export const useStanding = () => {
  return useClientStore('account', ({ standing: { value, error } }) => (error === undefined ? value : undefined));
};

export const useStandingState = () => useStanding()?.account_standing.state;
