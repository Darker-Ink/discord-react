import clsx from 'clsx';
import { intl, t } from '@discord/i18n';
import octopusUrl from '@/shared/assets/brand/octopus.svg?url';
import { APP_NAME } from '@/shared/lib/project';
import styles from './Brand.module.css';

interface BrandProps {
  className?: string;
}

/** The logo and name, and that it's not Discord. */
export const Brand = ({ className }: BrandProps) => (
  <div className={clsx(styles.brand, className)}>
    <img className={styles.logo} src={octopusUrl} alt="" />
    <span className={styles.name}>{APP_NAME}</span>
    <span className={styles.label}>{intl.string(t.UNOFFICIAL_CLIENT)}</span>
  </div>
);
