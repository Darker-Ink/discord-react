import { MfaCard } from './MfaCard';
import { PruneCard } from './PruneCard';
import { RiskyPermissionsCard } from './RiskyPermissionsCard';

export const PermissionsSection = () => (
  <>
    <MfaCard />
    <PruneCard />
    <RiskyPermissionsCard />
  </>
);
