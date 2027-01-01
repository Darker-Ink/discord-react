import { Heading } from 'discord-mana';
import { useId, type ReactNode } from 'react';
import styles from './InfoSection.module.css';

interface InfoSectionProps {
  title: string;
  children: ReactNode;
}

export const InfoSection = ({ title, children }: InfoSectionProps) => {
  const titleId = useId();

  return (
    <section className={styles.section} aria-labelledby={titleId}>
      <Heading id={titleId} variant="body-md/medium" color="text-strong">
        {title}
      </Heading>

      {children}
    </section>
  );
};
