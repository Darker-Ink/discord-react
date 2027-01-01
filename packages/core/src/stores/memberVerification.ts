import { omit, toLoaded, type Loadable } from '@core/lib';
import type { VerificationForm } from '@core/types';
import { createEventStore } from './createEventStore';

export interface MemberVerificationState {
  /** The rules and questions of servers, by server id. */
  forms: Record<string, Loadable<VerificationForm>>;
}

export const createMemberVerificationStore = createEventStore<MemberVerificationState>({
  initialState: { forms: {} },
  handlers: {
    MEMBER_VERIFICATION_CHANGE: ({ forms }, { guildId, form }) => ({ forms: { ...forms, [guildId]: form } }),

    INVITE_ACCEPTED: (state, { invite }) => {
      const { guild, member_verification_form: form } = invite;

      return guild && form ? { forms: { ...state.forms, [guild.id]: toLoaded(form) } } : state;
    },

    GUILD_DELETE: (state, { id, unavailable }) => (unavailable ? state : { forms: omit(state.forms, id) }),
    LOGOUT: () => ({ forms: {} }),
  },
});
