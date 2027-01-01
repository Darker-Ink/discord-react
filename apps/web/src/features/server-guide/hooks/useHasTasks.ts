import { useGuide } from './useGuide';
import { useGuideAccess } from './useGuideAccess';

/** Whether the user still has to do what the server asks new members to do. */
export const useHasTasks = (guildId: string) => {
  const { isNew, canOpen } = useGuideAccess(guildId);
  const { tasks } = useGuide(guildId);

  return isNew && canOpen && tasks.length > 0;
};
