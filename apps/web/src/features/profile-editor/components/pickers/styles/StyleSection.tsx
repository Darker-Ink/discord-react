import { Heading } from 'discord-mana';
import type { ReactNode } from 'react';
import { NitroMark } from '@/shared/components/NitroMark';
import styles from './StyleSection.module.css';

interface StyleSectionProps {
  title: string;
  children: ReactNode;
}

export const StyleSection = ({ title, children }: StyleSectionProps) => (
  <div className={styles.section}>
    <Heading variant="heading-sm/semibold" className={styles.title}>
      {title}
      <NitroMark size="xs" color="var(--text-default)" />
    </Heading>

    {children}
  </div>
);
