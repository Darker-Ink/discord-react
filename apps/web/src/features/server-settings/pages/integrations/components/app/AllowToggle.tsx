import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { CheckmarkLargeIcon, Clickable, XSmallIcon } from 'discord-mana';
import { useRef, type KeyboardEvent } from 'react';
import styles from './AllowToggle.module.css';

const OPTIONS = [
  { isAllowed: false, label: t.PERMISSION_OVERRIDE_DENY, icon: XSmallIcon },
  { isAllowed: true, label: t.PERMISSION_OVERRIDE_ALLOW, icon: CheckmarkLargeIcon },
];

const ARROWS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];

interface AllowToggleProps {
  isAllowed: boolean;
  isDisabled: boolean;
  onChange: (isAllowed: boolean) => void;
}

/** A cross and a tick, of which one is on. */
export const AllowToggle = ({ isAllowed, isDisabled, onChange }: AllowToggleProps) => {
  const ref = useRef<HTMLDivElement>(null);

  const select = (next: boolean) => {
    if (!isDisabled && next !== isAllowed) {
      onChange(next);
    }
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (ARROWS.includes(event.key)) {
      event.preventDefault();
      select(!isAllowed);
      ref.current?.querySelector<HTMLElement>('[aria-checked="false"]')?.focus();
    }
  };

  return (
    <div
      ref={ref}
      role="radiogroup"
      aria-orientation="horizontal"
      aria-disabled={isDisabled}
      className={clsx(styles.toggle, isDisabled && styles.isDisabled)}
      onKeyDown={handleKeyDown}
    >
      {OPTIONS.map((option) => {
        const isSelected = option.isAllowed === isAllowed;
        const Icon = option.icon;

        return (
          <Clickable
            key={String(option.isAllowed)}
            role="radio"
            aria-checked={isSelected}
            aria-label={intl.string(option.label)}
            tabIndex={isSelected ? 0 : -1}
            className={clsx(styles.option, option.isAllowed && styles.allow, isSelected && styles.isSelected)}
            onClick={() => select(option.isAllowed)}
          >
            <Icon size="xs" color="currentColor" />
          </Clickable>
        );
      })}
    </div>
  );
};
