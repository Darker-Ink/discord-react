import { useStanding } from './useStanding';

export const useViolation = (violationId: string) => {
  const standing = useStanding();

  return [...(standing?.classifications ?? []), ...(standing?.guild_classifications ?? [])].find(
    ({ id }) => id === violationId,
  );
};
