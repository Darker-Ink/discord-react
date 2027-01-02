import { defineModal } from '@/features/modals';

export const linkedRoleModals = {
  /** All of them in a server. */
  list: defineModal(() => import('./components/LinkedRolesModal').then((module) => module.LinkedRolesModal)),

  /** What the user has to connect for one of them. */
  getRole: defineModal(() => import('./components/get-role/GetRoleModal').then((module) => module.GetRoleModal)),
};
