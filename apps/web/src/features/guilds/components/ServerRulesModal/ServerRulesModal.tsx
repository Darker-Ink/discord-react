import { MaxCount } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import clsx from 'clsx';
import { Clickable, Heading, Text, Tooltip, type ModalRenderProps } from 'discord-mana';
import { UserError, FormModal } from '@/features/modals';
import { createRulesField, type TermsField } from '@/features/guilds/lib/verificationForm';
import { AddRow } from '@/shared/components/AddRow';
import { EXAMPLE_RULES } from './exampleRules';
import { RuleInput } from './RuleInput';
import styles from './ServerRulesModal.module.css';

interface Rule {
  /** Keeps the inputs apart while they're moved. */
  id: string;

  text: string;
}

const createRule = (text = ''): Rule => ({ id: crypto.randomUUID(), text });

interface ServerRulesModalProps extends ModalRenderProps {
  field?: TermsField;
  onSave: (field: TermsField) => unknown;
}

/** The rules that new members agree to. */
export const ServerRulesModal = ({ field, onSave, ...modalProps }: ServerRulesModalProps) => {
  const [rules, setRules] = useState(() =>
    (field?.values.length ? field.values : ['']).map((text) => createRule(text)),
  );

  const [draggedId, setDraggedId] = useState<string>();
  const [newId, setNewId] = useState<string>();
  const isFull = rules.length >= MaxCount.ServerRules;

  const limitText = isFull
    ? intl.formatToPlainString(t.MEMBER_VERIFICATION_RULE_LIMIT, { number: MaxCount.ServerRules })
    : null;

  const addRule = (text?: string) => {
    const last = rules.at(-1);

    if (text && last?.text === '') {
      setRules([...rules.slice(0, -1), { ...last, text }]);
      setNewId(last.id);
    } else {
      const rule = createRule(text);

      setRules([...rules, rule]);
      setNewId(rule.id);
    }
  };

  const removeRule = (index: number) => {
    const remaining = rules.toSpliced(index, 1);

    setRules(remaining.length > 0 ? remaining : [createRule()]);
  };

  const moveDraggedTo = (index: number) => {
    const from = rules.findIndex(({ id }) => id === draggedId);

    if (from >= 0 && from !== index) {
      setRules(rules.toSpliced(from, 1).toSpliced(index, 0, rules[from]));
    }
  };

  const save = () => {
    const texts = rules.map(({ text }) => text.trim()).filter(Boolean);

    if (texts.length === 0) {
      throw new UserError(intl.string(t.MEMBER_VERIFICATION_RULES_REQUIRED_ERROR));
    }

    return onSave(createRulesField(texts));
  };

  return (
    <FormModal
      {...modalProps}
      title={intl.string(t.MEMBER_VERIFICATION_FORM_ITEM_RULES)}
      submitText={intl.string(t.SAVE)}
      showsErrorAsText
      focusesSubmit
      onSubmit={save}
    >
      <div className={styles.rules}>
        {rules.map((rule, index) => (
          <RuleInput
            key={rule.id}
            value={rule.text}
            onChange={(text) => setRules(rules.with(index, { ...rule, text }))}
            onClear={() => removeRule(index)}
            canMove={rules.length > 1}
            isNew={rule.id === newId}
            isDragged={rule.id === draggedId}
            onDragStart={() => setDraggedId(rule.id)}
            onDragEnd={() => setDraggedId(undefined)}
            onDragOver={() => moveDraggedTo(index)}
          />
        ))}
      </div>

      {!isFull && <AddRow text={intl.string(t.MEMBER_VERIFICATION_ADD_RULE)} onClick={() => addRule()} />}

      <Heading className={styles.examplesTitle} variant="body-xs/semibold" color="text-muted">
        {intl.string(t.MEMBER_VERIFICATION_EXAMPLE_RULES_SUBTITLE)}
      </Heading>

      <div className={styles.examples}>
        {EXAMPLE_RULES.map(({ name, text }, index) => (
          <Tooltip key={index} text={limitText}>
            <Clickable
              className={clsx(styles.example, isFull && styles.disabled)}
              onClick={isFull ? undefined : () => addRule(intl.string(text))}
            >
              <Text tag="span" variant="body-sm/medium" color="interactive-text-default">
                {intl.string(name)}
              </Text>
            </Clickable>
          </Tooltip>
        ))}
      </div>
    </FormModal>
  );
};
