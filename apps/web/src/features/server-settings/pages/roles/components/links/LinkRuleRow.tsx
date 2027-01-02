import type { RoleRequirement } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { HiddenVisually, NumberInput, Switch, Text } from 'discord-mana';
import { useId, useState } from 'react';
import { fromLinkValue, getMinCount, toLinkValue } from '@/features/linked-roles/lib/linkOperators';
import type { LinkRule } from '@/features/server-settings/pages/roles/lib/linkRules';
import styles from './LinkRuleRow.module.css';

export interface LinkRuleValue {
  operator: number;
  value: string;
}

interface LinkRuleRowProps {
  rule: LinkRule;

  /** Undefined while the rule is off. */
  link: RoleRequirement | undefined;

  isLocked: boolean;
  onChange: (value: LinkRuleValue | null) => void;
}

export const LinkRuleRow = ({
  rule: { title, operator, describe, isSwitch = false },
  link,
  isLocked,
  onChange,
}: LinkRuleRowProps) => {
  const id = useId();
  const savedCount = fromLinkValue(link?.value, operator);

  /** Also while the rule is off, and undefined while the field is empty. */
  const [count, setCount] = useState<number | undefined>(savedCount);

  if (link && count !== undefined && count !== savedCount) {
    setCount(savedCount);
  }

  const shownCount = count ?? savedCount;
  const isOn = isSwitch ? link?.value === '1' : link !== undefined;

  const toggle = (next: boolean) => {
    setCount(shownCount);
    onChange(next ? { operator, value: isSwitch ? '1' : toLinkValue(shownCount, operator) } : null);
  };

  const changeCount = (next: number | undefined) => {
    setCount(next);

    if (link && next !== undefined) {
      onChange({ operator, value: toLinkValue(next, operator) });
    }
  };

  return (
    <tr className={styles.row}>
      <th scope="row">
        <HiddenVisually>
          <label htmlFor={id}>{title}</label>
        </HiddenVisually>
      </th>

      <td className={styles.label}>
        <Text variant="body-md/semibold" aria-hidden>
          {title}
        </Text>

        <Text variant="body-md/normal">{describe(shownCount)}</Text>
      </td>

      <td>
        {!isSwitch && (
          <div className={styles.count}>
            <NumberInput
              aria-label={intl.string(t.COUNT)}
              min={getMinCount(operator)}
              value={count}
              onChange={changeCount}
              disabled={isLocked || !link}
            />
          </div>
        )}
      </td>

      <td>
        <Switch id={id} checked={isOn} onChange={toggle} disabled={isLocked} />
      </td>
    </tr>
  );
};
