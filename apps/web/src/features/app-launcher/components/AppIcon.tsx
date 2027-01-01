import { clsx } from 'clsx';
import { getLauncherIconURL } from '@/features/app-launcher/lib/getLauncherIconURL';
import type { LauncherApp } from '@/features/app-launcher/lib/types';
import styles from './AppIcon.module.css';

interface AppIconProps {
  app: LauncherApp;
  size: number;
  className?: string;
}

export const AppIcon = ({ app, size, className }: AppIconProps) => (
  <img
    className={clsx(styles.icon, className)}
    src={getLauncherIconURL(app, size)}
    alt=""
    width={size}
    height={size}
    draggable={false}
  />
);
