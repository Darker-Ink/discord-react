import { MaxCount } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import { AddRow } from '@/shared/components/AddRow';
import { ExamplePills } from '@/shared/components/ExamplePills';
import { useDragOrder } from '@/shared/hooks/useDragOrder';
import { EXAMPLE_RULES } from './exampleRules';
import { RuleInput } from './RuleInput';
import { createRule, type Rule } from './rules';
import styles from './RulesEditor.module.css';

interface RulesEditorProps {
  rules: Rule[];
  onChange: (rules: Rule[]) => void;
}

/** The list of a server's rules, with examples to add. */
export const RulesEditor = ({ rules, onChange }: RulesEditorProps) => {
  const { draggedIndex, getDragProps } = useDragOrder(rules, onChange);
  const [newId, setNewId] = useState<string>();
  const isFull = rules.length >= MaxCount.ServerRules;

  const addRule = (text?: string) => {
    const last = rules.at(-1);

    if (text && last?.text === '') {
      onChange([...rules.slice(0, -1), { ...last, text }]);
      setNewId(last.id);
    } else {
      const rule = createRule(text);

      onChange([...rules, rule]);
      setNewId(rule.id);
    }
  };

  const removeRule = (index: number) => {
    const remaining = rules.toSpliced(index, 1);

    onChange(remaining.length > 0 ? remaining : [createRule()]);
  };

  return (
    <>
      <div className={styles.rules}>
        {rules.map((rule, index) => (
          <RuleInput
            key={rule.id}
            value={rule.text}
            onChange={(text) => onChange(rules.with(index, { ...rule, text }))}
            onClear={() => removeRule(index)}
            canMove={rules.length > 1}
            isNew={rule.id === newId}
            isDragged={index === draggedIndex}
            {...getDragProps(index)}
          />
        ))}
      </div>

      {!isFull && <AddRow text={intl.string(t.MEMBER_VERIFICATION_ADD_RULE)} onClick={() => addRule()} />}

      <ExamplePills
        title={intl.string(t.MEMBER_VERIFICATION_EXAMPLE_RULES_SUBTITLE)}
        pills={EXAMPLE_RULES.map(({ name, text }) => ({
          text: intl.string(name),
          onClick: () => addRule(intl.string(text)),
        }))}
        isOnPanel
        isDisabled={isFull}
        tooltip={
          isFull
            ? intl.formatToPlainString(t.MEMBER_VERIFICATION_RULE_LIMIT, { number: MaxCount.ServerRules })
            : undefined
        }
      />
    </>
  );
};
