import type { ReactNode } from 'react';
import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';
import { moderationModals } from '@/features/moderation';
import { getRules } from './rules';
import { isNewRule, RULE_TYPES, type AutoModRule } from './ruleTypes';
import { getSaveError, saveRule } from './saveRule';
import { intl } from '@discord/i18n';

interface EditorState {
  /** The rule whose card is open, with its changes. Only one is open at a time. */
  rule: AutoModRule | null;

  hasChanges: boolean;
  isSaving: boolean;
  error: ReactNode;
}

const CLOSED: EditorState = { rule: null, hasChanges: false, isSaving: false, error: undefined };

const store = createStore<EditorState>(() => CLOSED);

export const useRuleEditor = () => useStore(store);

export const closeRule = () => store.setState(CLOSED);

export const openRule = (rule: AutoModRule) => store.setState({ ...CLOSED, rule });

export const changeRule = (changes: Partial<AutoModRule>) => {
  store.setState(({ rule, isSaving }) => {
    return rule && !isSaving ? { rule: { ...rule, ...changes }, hasChanges: true, error: undefined } : {};
  });
};

export const changeTrigger = (changes: Partial<AutoModRule['trigger_metadata']>) => {
  const { rule } = store.getState();

  if (rule) {
    changeRule({ trigger_metadata: { ...rule.trigger_metadata, ...changes } });
  }
};

/** Closes the card once it's through. */
export const saveOpenRule = async () => {
  const { rule, hasChanges } = store.getState();

  if (!rule || (!hasChanges && !isNewRule(rule))) {
    closeRule();

    return;
  }

  store.setState({ isSaving: true });

  try {
    await saveRule(rule);
    closeRule();
  } catch (error) {
    store.setState({ isSaving: false, error: getSaveError(error) });
  }
};

/** The name without the changes. */
const getSavedName = (rule: AutoModRule) => {
  const saved = getRules(rule.guild_id).find(({ id }) => id === rule.id);

  return saved?.name ?? intl.string(RULE_TYPES[rule.trigger_type].name);
};

const askToDiscard = (onConfirm: () => void) => {
  const { rule } = store.getState();

  if (rule) {
    void moderationModals.discardAutomodChanges.open({ ruleName: getSavedName(rule), onConfirm });
  }
};

/** Asks before the changes of another rule are lost. */
export const openRuleSafely = (rule: AutoModRule) => {
  if (store.getState().hasChanges) {
    askToDiscard(() => openRule(rule));
  } else {
    openRule(rule);
  }
};

/** Asks before another page of the settings opens. */
export const leaveEditor = (leave: () => void) => {
  if (store.getState().rule) {
    askToDiscard(() => {
      closeRule();
      leave();
    });
  } else {
    leave();
  }
};
