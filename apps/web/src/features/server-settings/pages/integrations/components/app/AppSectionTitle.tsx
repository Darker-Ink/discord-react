import { Heading } from 'discord-mana';
import type { IntegrationIcon } from '@/features/server-settings/pages/integrations/components/IntegrationInfo';
import styles from './AppSectionTitle.module.css';

export const AppSectionTitle = ({ icon: Icon, title }: { icon: IntegrationIcon; title: string }) => (
  <header className={styles.title}>
    <Icon size="md" color="currentColor" className={styles.icon} />
    <Heading variant="heading-sm/semibold">{title}</Heading>
  </header>
);
