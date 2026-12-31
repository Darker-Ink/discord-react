import { omit } from '@core/lib';
import { createEventStore } from './createEventStore';

export interface ViewedRolesState {
  /** Servers that are shown the way someone with these roles sees them. By server id. */
  roleIds: Record<string, string[]>;
}

export const createViewedRolesStore = createEventStore<ViewedRolesState>({
  initialState: { roleIds: {} },
  handlers: {
    VIEWED_ROLES_CHANGE: (state, { guildId, roleIds }) => ({
      // Everyone has the @everyone role, it isn't one of a member's.
      roleIds: roleIds
        ? { ...state.roleIds, [guildId]: roleIds.filter((id) => id !== guildId) }
        : omit(state.roleIds, guildId),
    }),

    GUILD_ROLE_DELETE: (state, { guild_id: guildId, role_id: roleId }) => {
      const viewed = state.roleIds[guildId];

      return viewed?.includes(roleId)
        ? { roleIds: { ...state.roleIds, [guildId]: viewed.filter((id) => id !== roleId) } }
        : state;
    },

    GUILD_DELETE: (state, { id }) => (id in state.roleIds ? { roleIds: omit(state.roleIds, id) } : state),

    LOGOUT: () => ({ roleIds: {} }),
  },
});
