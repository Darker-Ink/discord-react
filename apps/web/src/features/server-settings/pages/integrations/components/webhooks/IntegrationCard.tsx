import { clsx } from 'clsx';
import { Card, ChevronSmallDownIcon, ChevronSmallRightIcon, Clickable, Divider, Stack } from 'discord-mana';
import { use, useEffect, useRef, type ReactNode } from 'react';
import {
  IntegrationInfo,
  type IntegrationInfoProps,
} from '@/features/server-settings/pages/integrations/components/IntegrationInfo';
import { editCard } from '@/features/server-settings/pages/integrations/lib/integrationsView';
import { UnsavedChangesContext } from '@/shared/components/UnsavedChanges';
import styles from './IntegrationCard.module.css';

interface IntegrationCardProps extends Omit<IntegrationInfoProps, 'children'> {
  id: string;
  isOpen: boolean;
  isNew?: boolean;

  /** More space over what can be changed. */
  isSpacious?: boolean;

  /** What can be changed, while it's open. */
  children: ReactNode;
}

/** A webhook or a followed channel, which opens to be changed. */
export const IntegrationCard = ({
  id,
  isOpen,
  isNew = false,
  isSpacious = false,
  children,
  ...info
}: IntegrationCardProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const { tryToLeave } = use(UnsavedChangesContext);
  const Arrow = isOpen ? ChevronSmallDownIcon : ChevronSmallRightIcon;

  useEffect(() => {
    if (isNew) {
      ref.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [isNew]);

  return (
    <Card ref={ref} className={clsx(styles.card, isNew && styles.isNew)}>
      <Clickable
        className={styles.header}
        aria-expanded={isOpen}
        onClick={() => tryToLeave(() => editCard(isOpen ? undefined : id))}
      >
        <Stack direction="horizontal" justify="space-between" align="center">
          <IntegrationInfo {...info} />
          <Arrow size="custom" width={24} height={24} color="currentColor" className={styles.arrow} aria-hidden />
        </Stack>
      </Clickable>

      {isOpen && (
        <div className={clsx(styles.body, isSpacious && styles.spacious)}>
          <Divider className={styles.divider} />
          {children}
        </div>
      )}
    </Card>
  );
};
