import clsx from 'clsx';
import { Heading, Text, type IconProps } from 'discord-mana';
import type { ComponentType, ReactNode } from 'react';
import { intl, t } from '@discord/i18n';
import stars from '@/features/inbox/assets/stars.svg';
import styles from './EmptyInbox.module.css';

interface EmptyInboxProps {
  icon: ComponentType<IconProps<'color'>>;
  title: string;
  children: ReactNode;

  /** Something broke, so there's no tip and nothing to celebrate. */
  isError?: boolean;
}

export const EmptyInbox = ({ icon: Icon, title, children, isError = false }: EmptyInboxProps) => (
  <div className={styles.empty}>
    <div className={clsx(styles.picture, isError && styles.plain)}>
      <Icon className={styles.icon} size="custom" width={36} height={36} color="currentColor" />
      {!isError && <img className={styles.stars} src={stars} alt="" />}
    </div>

    <Heading className={styles.title} variant="heading-xl/semibold">
      {title}
    </Heading>

    <Text variant="body-xs/normal" color="text-default">
      {!isError && (
        <Text tag="span" className={styles.tip} variant="body-xs/semibold" color="text-feedback-positive">
          {intl.string(t.FORM_LABEL_ROLES_PRO_TIP)}:{' '}
        </Text>
      )}

      {children}
    </Text>
  </div>
);
