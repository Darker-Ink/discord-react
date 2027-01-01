import { intl, t } from '@discord/i18n';
import { ArrowSmallLeftIcon, Clickable, Heading, KeyCombo } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './ModPageHeader.module.css';

interface PageHeaderProps {
  title: ReactNode;
  actions?: ReactNode;

  /** What escape does too. */
  onLeave: () => void;
}

export const PageHeader = ({ title, actions, onLeave }: PageHeaderProps) => (
  <div className={styles.header}>
    <div className={styles.title}>{title}</div>

    <div className={styles.actions}>
      {actions}

      <Clickable onClick={onLeave}>
        <KeyCombo shortcut="esc" className={styles.keys} keyClassName={styles.key} />
      </Clickable>
    </div>
  </div>
);

/** Of the pages that the overview leads to. */
export const SubpageHeader = ({ onBack }: { onBack: () => void }) => (
  <PageHeader
    onLeave={onBack}
    title={
      <Clickable className={styles.back} onClick={onBack}>
        <ArrowSmallLeftIcon size="custom" width={20} height={20} />
        <Heading variant="heading-sm/semibold">{intl.string(t.BACK)}</Heading>
      </Clickable>
    }
  />
);
