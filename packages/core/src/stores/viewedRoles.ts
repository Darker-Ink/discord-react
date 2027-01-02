import { omit } from '@core/lib';
import { createEventStore } from './createEventStore';

export interface ViewedRolesState {
  /** Servers that are shown the way someone with these roles sees them. By server id. */
  roleIds: Record<string, string[]>;

  /** Those among them that are shown as if the user just joined. By server id. */
  newMembers: Record<string, boolean>;
}

const stop = ({ roleIds, newMembers }: ViewedRolesState, guildId: string): ViewedRolesState => ({
  roleIds: omit(roleIds, guildId),
  newMembers: omit(newMembers, guildId),
});

export const createViewedRolesStore = createEventStore<ViewedRolesState>({
  initialState: { roleIds: {}, newMembers: {} },
  handlers: {
    // What such a view kept aside is gone then.
    READY: (state) => Object.keys(state.newMembers).reduce(stop, state),

    NEW_MEMBER_VIEW_START: ({ roleIds, newMembers }, { guildId }) => ({
      roleIds: { ...roleIds, [guildId]: [] },
      newMembers: { ...newMembers, [guildId]: true },
    }),

    NEW_MEMBER_VIEW_STOP: (state, { guildId }) => stop(state, guildId),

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

    GUILD_DELETE: (state, { id }) => (id in state.roleIds ? stop(state, id) : state),

    LOGOUT: () => ({ roleIds: {}, newMembers: {} }),
  },
});
