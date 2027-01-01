import { defineModal } from '@/features/modals';

export const serverGuideModals = {
  /** After the last thing that new members are asked to do. */
  tasksDone: defineModal(() => import('./components/tasks/TasksDoneModal').then((module) => module.TasksDoneModal)),
};
