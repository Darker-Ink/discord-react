import clsx from 'clsx';
import { intl, t } from '@discord/i18n';
import { APP_NAME } from '@/shared/lib/project';
import styles from './Brand.module.css';

interface BrandProps {
  className?: string;
}

/** The name, and that it's not Discord. */
export const Brand = ({ className }: BrandProps) => (
  <div className={clsx(styles.brand, className)}>
    <span className={styles.name}>{APP_NAME}</span>
    <span className={styles.label}>{intl.string(t.UNOFFICIAL_CLIENT)}</span>
  </div>
);
