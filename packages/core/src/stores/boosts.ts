import { omit, type Loadable } from '@core/lib';
import type { AppliedBoost, BoostSlot } from '@core/types';
import { createEventStore } from './createEventStore';

export interface BoostsState {
  /** By server, for those it was loaded for. Boosts that are over stay in it. */
  applied: Record<string, Loadable<AppliedBoost[]>>;

  /** The user's own. */
  slots: Loadable<BoostSlot[]>;
}

const EMPTY: BoostsState = { applied: {}, slots: { isLoading: false } };

const setSlot = ({ slots }: BoostsState, slot: BoostSlot): Partial<BoostsState> => {
  if (!slots.value) {
    return {};
  }

  const isKnown = slots.value.some(({ id }) => id === slot.id);

  return {
    slots: {
      ...slots,
      value: isKnown ? slots.value.map((other) => (other.id === slot.id ? slot : other)) : [...slots.value, slot],
    },
  };
};

export const createBoostsStore = createEventStore<BoostsState>({
  initialState: EMPTY,
  handlers: {
    APPLIED_BOOSTS_CHANGE: ({ applied }, { guildId, boosts }) => ({ applied: { ...applied, [guildId]: boosts } }),
    BOOST_SLOTS_CHANGE: (_state, { slots }) => ({ slots }),

    USER_PREMIUM_GUILD_SUBSCRIPTION_SLOT_CREATE: setSlot,
    USER_PREMIUM_GUILD_SUBSCRIPTION_SLOT_UPDATE: setSlot,

    GUILD_DELETE: (state, { id, unavailable }) => (unavailable ? state : { applied: omit(state.applied, id) }),
    LOGOUT: () => EMPTY,
  },
});
