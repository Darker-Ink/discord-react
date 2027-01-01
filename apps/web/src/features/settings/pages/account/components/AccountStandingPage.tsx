import { Spinner } from 'discord-mana';
import { useEffect } from 'react';
import { useStanding } from '@/features/settings/pages/account/hooks/useStanding';
import { splitViolations } from '@/features/settings/pages/account/lib/violations';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { StandingError } from './StandingError';
import { StandingSummary } from './StandingSummary';
import { Violations } from './Violations';

export const AccountStandingPage = () => {
  const standing = useStanding();
  const isLoading = useClientStore('account', (state) => state.standing.isLoading);

  useEffect(() => {
    void client.account.loadStanding();
  }, []);

  if (isLoading) {
    return <Spinner />;
  }

  if (!standing) {
    return <StandingError />;
  }

  const { active, expired } = splitViolations(standing);

  return (
    <div>
      <StandingSummary state={standing.account_standing.state} />

      {active.length + expired.length > 0 && (
        <div>
          <Violations violations={active} isActive />
          <Violations violations={expired} isActive={false} />
        </div>
      )}
    </div>
  );
};
