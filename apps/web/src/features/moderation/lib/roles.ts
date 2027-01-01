import type { APIRole } from 'discord-api-types/v10';

export type RoleSummary = Pick<APIRole, 'id' | 'name' | 'color' | 'colors'>;

export type RoleAction = 'add' | 'remove';
