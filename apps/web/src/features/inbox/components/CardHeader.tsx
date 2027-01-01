import clsx from 'clsx';
import { ButtonGroup, ChevronSmallRightIcon, Clickable, FocusRing, Heading, Text, useListItem } from 'discord-mana';
import type { KeyboardEvent, MouseEvent, ReactNode } from 'react';
import { MentionBadge } from '@/shared/components/MentionBadge';
import styles from './CardHeader.module.css';

const FOCUS_OFFSET = { top: 8, bottom: 8, left: -4, right: -4 };

export interface CardHeaderProps {
  /** For the arrow keys. */
  itemId: string;

  /** Above everything else. */
  status?: ReactNode;

  picture: ReactNode;

  /** In front of the name. */
  icon?: ReactNode;

  name: string;
  mentionCount?: number;
  isLowImportance?: boolean;
  subtitle?: ReactNode;
  buttons?: ReactNode;

  /** The button to collapse the card. */
  toggle?: ReactNode;

  isCollapsed?: boolean;
  onToggle?: () => void;
  onOpen: (event: MouseEvent | KeyboardEvent) => void;
}

export const CardHeader = ({
  itemId,
  status,
  picture,
  icon,
  name,
  mentionCount = 0,
  isLowImportance,
  subtitle,
  buttons,
  toggle,
  isCollapsed = false,
  onToggle,
  onOpen,
}: CardHeaderProps) => {
  const itemProps = useListItem(itemId);

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if ((event.key === 'Enter' || event.key === ' ') && event.target === event.currentTarget) {
      event.preventDefault();
      onOpen(event);
    } else if (event.key === (isCollapsed ? 'ArrowRight' : 'ArrowLeft')) {
      onToggle?.();
    }
  };

  return (
    <div className={styles.container}>
      {status}

      <FocusRing offset={FOCUS_OFFSET}>
        <div {...itemProps} className={clsx(styles.header, isCollapsed && styles.collapsed)} onKeyDown={onKeyDown}>
          <Clickable className={styles.picture} tabIndex={-1} aria-hidden onClick={onOpen}>
            {picture}
          </Clickable>

          <ChevronSmallRightIcon className={styles.chevron} size="xxs" />

          <div className={styles.names}>
            <Heading className={styles.heading} variant="body-md/semibold" color="text-default">
              <Clickable className={styles.name} onClick={onOpen}>
                {icon}
                <span className={styles.text}>{name}</span>

                {mentionCount > 0 && (
                  <div className={styles.badge}>
                    <MentionBadge count={mentionCount} isLowImportance={isLowImportance} />
                  </div>
                )}
              </Clickable>
            </Heading>

            <Text variant="body-xs/normal" color="text-default">
              {typeof subtitle === 'string' ? (
                <Clickable className={clsx(styles.text, styles.place)} onClick={onOpen}>
                  {subtitle}
                </Clickable>
              ) : (
                subtitle
              )}
            </Text>
          </div>

          <ButtonGroup size="sm" className={styles.buttons}>
            {buttons}
          </ButtonGroup>

          {toggle}
        </div>
      </FocusRing>
    </div>
  );
};
