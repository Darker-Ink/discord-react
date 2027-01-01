import { intl, t, type PlainMessage } from '@discord/i18n';
import clsx from 'clsx';
import { Clickable, Text } from 'discord-mana';
import styles from './StepTabs.module.css';

interface StepTabsProps {
  /** The names of the steps. */
  steps: PlainMessage[];

  current: number;

  /** Whether the current step is filled in. */
  canGoOn: boolean;

  onSelect: (index: number) => void;
}

/** A bar for each step of a form, to jump between them. */
export const StepTabs = ({ steps, current, canGoOn, onSelect }: StepTabsProps) => (
  <div className={styles.tabs} role="tablist">
    {steps.map((step, index) => {
      const name = intl.string(step);
      const isCurrent = index === current;
      const isDisabled = index > current && !canGoOn;

      return (
        <Clickable
          key={index}
          role="tab"
          className={clsx(styles.tab, { [styles.current]: isCurrent })}
          tabIndex={isDisabled ? -1 : 0}
          aria-label={`${intl.formatToPlainString(t.STEP_INDICATOR, { stepNumber: index + 1, stepCount: steps.length })}: ${name}`}
          aria-selected={isCurrent}
          aria-current={isCurrent ? 'step' : undefined}
          aria-disabled={isDisabled || undefined}
          onClick={isDisabled ? undefined : () => onSelect(index)}
        >
          <div className={styles.bar} />

          <Text variant="body-xs/normal" color={isCurrent ? 'text-brand' : 'text-muted'}>
            {name}
          </Text>
        </Clickable>
      );
    })}
  </div>
);
