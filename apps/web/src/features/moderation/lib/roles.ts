import type { APIRole } from 'discord-api-types/v10';

export type RoleSummary = Pick<APIRole, 'id' | 'name' | 'color' | 'colors'>;

export type RoleAction = 'add' | 'remove';

/** How many roles can be added or removed at a time. */
export const MAX_ROLES = 10;

export const MAX_NEW_MEMBERS = 30;
