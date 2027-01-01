import type { ReactNode } from 'react';
import { Heading, type HeadingProps } from 'discord-mana';
import styles from './ReportSection.module.css';

interface ReportSectionProps {
  title: string;
  titleVariant?: HeadingProps['variant'];
  children: ReactNode;
}

export const ReportSection = ({ title, titleVariant = 'heading-xs/medium', children }: ReportSectionProps) => (
  <div className={styles.section}>
    <Heading variant={titleVariant} color="text-default" className={styles.title}>
      {title}
    </Heading>

    {children}
  </div>
);
