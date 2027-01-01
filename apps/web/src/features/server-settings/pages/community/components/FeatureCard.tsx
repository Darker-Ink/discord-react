import { Heading, Text, type IconProps } from 'discord-mana';
import type { ComponentType, ReactNode } from 'react';
import styles from './FeatureCard.module.css';

interface FeatureCardProps {
  icon: ComponentType<IconProps<'color'>>;
  color: string;
  title: string;
  children: ReactNode;
}

/** Something that communities have. */
export const FeatureCard = ({ icon: Icon, color, title, children }: FeatureCardProps) => (
  <div className={styles.card}>
    <div className={styles.icon}>
      <Icon size="custom" width={24} height={24} color={color} />
    </div>

    <Heading variant="heading-sm/semibold" className={styles.title}>
      {title}
    </Heading>

    <Text variant="body-sm/normal" color="text-default">
      {children}
    </Text>
  </div>
);
