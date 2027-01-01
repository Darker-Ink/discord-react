import { useProfileState } from './useProfileState';

export const useHasProfileChanges = () => {
  return useProfileState(({ drafts }) => Object.values(drafts).some((draft) => Object.keys(draft).length > 0));
};
