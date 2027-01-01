import { Heading, type IconSize } from 'discord-mana';
import type { IntegrationIcon } from '@/features/server-settings/pages/integrations/components/IntegrationInfo';
import styles from './AppSectionTitle.module.css';

interface AppSectionTitleProps {
  icon: IntegrationIcon;
  iconSize?: IconSize;
  title: string;
}

export const AppSectionTitle = ({ icon: Icon, iconSize = 'md', title }: AppSectionTitleProps) => (
  <header className={styles.title}>
    <Icon size={iconSize} color="currentColor" className={styles.icon} />
    <Heading variant="heading-sm/semibold">{title}</Heading>
  </header>
);
