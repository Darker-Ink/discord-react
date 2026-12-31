import { appearance } from '@discord-react/settings';
import { useNitroFeature } from '@/shared/hooks/useNitroFeature';
import { useCurrentUser } from '@/shared/hooks/useEntities';

export const useCanUseColorThemes = () => {
  const isLoading = useCurrentUser() === null;
  const hasFeature = useNitroFeature('colorThemes');
  const isAllowedLocally = appearance.use('localColorThemes');

  // Keeps the last theme until the account is there, or the colors would change during the start.
  return isLoading || hasFeature || isAllowedLocally;
};
