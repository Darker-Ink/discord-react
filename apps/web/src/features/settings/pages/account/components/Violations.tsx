import type { Classification } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ChevronSmallDownIcon, ChevronSmallUpIcon, Clickable, Heading, tokens, WarningIcon } from 'discord-mana';
import { useState } from 'react';
import { NoActiveViolations, NoExpiredViolations } from './NoViolations';
import { ViolationRow } from './ViolationRow';
import styles from './Violations.module.css';

const PAGE_SIZE = 3;

interface ViolationsProps {
  violations: Classification[];

  /** Whether they still count. */
  isActive: boolean;
}

/** A list that's closed at first. */
export const Violations = ({ violations, isActive }: ViolationsProps) => {
  const [isOpen, setOpen] = useState(false);
  const [shownCount, setShownCount] = useState(PAGE_SIZE);

  const count = violations.length;
  const nextCount = Math.min(PAGE_SIZE, count - shownCount);
  const Caret = isOpen ? ChevronSmallUpIcon : ChevronSmallDownIcon;

  return (
    <div className={styles.list}>
      <Clickable className={styles.header} onClick={() => setOpen(!isOpen)}>
        <div className={styles.icon}>
          <WarningIcon size="md" color={isActive ? tokens.colors.INTERACTIVE_TEXT_ACTIVE : tokens.colors.ICON_MUTED} />
        </div>

        <div className={styles.title}>
          <Heading variant="heading-sm/semibold" color="text-default">
            {intl.formatToPlainString(
              isActive
                ? t.SAFETY_HUB_VIOLATIONS_CONTAINER_HEADER_ACTIVE_V2
                : t.SAFETY_HUB_VIOLATIONS_CONTAINER_HEADER_EXPIRED_V2,
              { count: String(count) },
            )}
          </Heading>

          <Heading variant="body-sm/normal" color="text-muted">
            {intl.string(
              isActive
                ? t.SAFETY_HUB_VIOLATIONS_CONTAINER_SUBHEADER_ACTIVE_V2
                : t.SAFETY_HUB_VIOLATIONS_CONTAINER_SUBHEADER_EXPIRED_V2,
            )}
          </Heading>
        </div>

        <div className={styles.caret}>
          <Caret size="custom" width={18} height={18} color="currentColor" />
        </div>
      </Clickable>

      {isOpen && (
        <div className={styles.items}>
          <div className={styles.separator} />

          {violations.slice(0, shownCount).map((violation) => (
            <ViolationRow key={violation.id} violation={violation} />
          ))}

          {nextCount > 0 && (
            <>
              <div className={styles.separator} />

              <button type="button" className={styles.more} onClick={() => setShownCount(shownCount + nextCount)}>
                {intl.format(t.SAFETY_HUB_VIOLATIONS_CONTAINER_PAGINATION_BUTTON, { nextPageSize: nextCount })}
              </button>
            </>
          )}

          {count === 0 && (isActive ? <NoActiveViolations /> : <NoExpiredViolations />)}
        </div>
      )}
    </div>
  );
};
