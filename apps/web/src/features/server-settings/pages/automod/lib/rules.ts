import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';
import { clearOnLogout } from '@/shared/lib/clearOnLogout';
import { client } from '@/shared/lib/client';
import { isDefaultRule, type AutoModRule } from './ruleTypes';

interface RulesState {
  /** By server. */
  rules: Record<string, AutoModRule[]>;

  failed: Record<string, boolean>;
  loading: Record<string, boolean>;
}

const store = createStore<RulesState>(() => ({ rules: {}, failed: {}, loading: {} }));

clearOnLogout(store);

/** In ms. Going back and forth between pages doesn't ask for them each time. */
const FRESH_TIME = 20_000;

const loadedAt = new Map<string, number>();

const setRules = (guildId: string, change: (rules: AutoModRule[]) => AutoModRule[]) => {
  store.setState(({ rules }) => ({ rules: { ...rules, [guildId]: change(rules[guildId] ?? []) } }));
};

export const loadRules = async (guildId: string) => {
  if (Date.now() - (loadedAt.get(guildId) ?? 0) <= FRESH_TIME) {
    return;
  }

  const mark = (key: 'failed' | 'loading', value: boolean) => {
    store.setState((state) => ({ [key]: { ...state[key], [guildId]: value } }));
  };

  loadedAt.set(guildId, Date.now());
  mark('loading', true);

  try {
    const rules = await client.autoMod.getRules(guildId);

    setRules(guildId, () => (Array.isArray(rules) ? rules : []));
    mark('failed', false);
  } catch {
    loadedAt.delete(guildId);
    mark('failed', true);
  }

  mark('loading', false);
};

/** Takes the place of the rule with the same id, or of the default one that it was made from. */
export const putRule = (rule: AutoModRule) => {
  setRules(rule.guild_id, (rules) => {
    const others = rules.filter((other) => !isDefaultRule(other) || other.trigger_type !== rule.trigger_type);

    return others.some(({ id }) => id === rule.id)
      ? others.map((other) => (other.id === rule.id ? rule : other))
      : [...others, rule];
  });
};

export const dropRule = ({ guild_id: guildId, id }: AutoModRule) => {
  setRules(guildId, (rules) => rules.filter((rule) => rule.id !== id));
};

const NO_RULES: AutoModRule[] = [];

export const getRules = (guildId: string) => store.getState().rules[guildId] ?? NO_RULES;

export const useRules = (guildId: string) => {
  const rules = useStore(store, (state) => state.rules[guildId]);
  const isLoading = useStore(store, (state) => state.loading[guildId] ?? false);
  const hasFailed = useStore(store, (state) => state.failed[guildId] ?? false);

  return { rules: rules ?? NO_RULES, isLoading, isBroken: hasFailed && rules === undefined };
};
