import { useClientStore } from '@/shared/hooks/useClientStore';
import { useGuide } from './useGuide';

const NOTHING: Record<string, boolean> = {};

/** What new members are asked to do, and how much of it the user did. */
export const useTasks = (guildId: string) => {
  const { tasks } = useGuide(guildId);
  const completed = useClientStore('onboarding', ({ completedActions }) => completedActions[guildId]) ?? NOTHING;
  const isCompleted = (channelId: string) => completed[channelId] ?? false;

  return { tasks, isCompleted, completedCount: tasks.filter(({ channel_id: id }) => isCompleted(id)).length };
};
