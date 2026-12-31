import { useState } from 'react';
import { Button, PlusMediumIcon, Text, type ModalRenderProps } from 'discord-mana';
import { UserError, FormModal } from '@/features/modals';
import { createRulesField, type TermsField } from '@/features/guilds/lib/verificationForm';
import { EXAMPLE_RULES } from './exampleRules';
import { RuleInput } from './RuleInput';
import styles from './ServerRulesModal.module.css';

const RULE_LIMIT = 16;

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
  const [rules, setRules] = useState(() => (field?.values.length ? field.values : ['']).map(createRule));
  const [draggedId, setDraggedId] = useState<string>();
  const isFull = rules.length >= RULE_LIMIT;

  const addRule = (text?: string) => {
    const last = rules.at(-1);

    if (text && last?.text === '') {
      setRules([...rules.slice(0, -1), { ...last, text }]);
    } else {
      setRules([...rules, createRule(text)]);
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
      throw new UserError('You need to add one or more rules.');
    }

    return onSave(createRulesField(texts));
  };

  return (
    <FormModal {...modalProps} title="Server Rules" submitText="Save" onSubmit={save}>
      <div className={styles.rules}>
        {rules.map((rule, index) => (
          <RuleInput
            key={rule.id}
            value={rule.text}
            onChange={(text) => setRules(rules.with(index, { ...rule, text }))}
            onClear={() => removeRule(index)}
            canMove={rules.length > 1}
            isDragged={rule.id === draggedId}
            onDragStart={() => setDraggedId(rule.id)}
            onDragEnd={() => setDraggedId(undefined)}
            onDragOver={() => moveDraggedTo(index)}
          />
        ))}
      </div>

      {!isFull && (
        <Button size="sm" variant="secondary" icon={PlusMediumIcon} text="Add a rule" onClick={() => addRule()} />
      )}

      <Text className={styles.examplesLabel} variant="body-sm/medium" color="text-muted">
        Example rules
      </Text>

      <div className={styles.examples}>
        {EXAMPLE_RULES.map(({ name, text }) => (
          <Button
            key={name}
            size="sm"
            variant="secondary"
            icon={PlusMediumIcon}
            text={name}
            disabled={isFull}
            title={isFull ? `You can only add up to ${RULE_LIMIT} rules` : undefined}
            onClick={() => addRule(text)}
          />
        ))}
      </div>
    </FormModal>
  );
};
