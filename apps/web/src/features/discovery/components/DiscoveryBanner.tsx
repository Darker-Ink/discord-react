import { Heading, Text, isThemeLight, useThemeContext } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './DiscoveryBanner.module.css';

interface DiscoveryBannerProps {
  title: ReactNode;
  description: string;
}

/** What a page is for, in big letters. The header is over the top of it. */
export const DiscoveryBanner = ({ title, description }: DiscoveryBannerProps) => {
  const { theme } = useThemeContext();

  return (
    <div className={styles.banner}>
      <div className={styles.background} />

      <div className={styles.content}>
        <Heading className={styles.title} variant="display-lg" color="text-strong">
          {title}
        </Heading>

        <Text
          className={styles.description}
          variant="body-md/medium"
          color={isThemeLight(theme) ? 'text-strong' : 'text-muted'}
        >
          {description}
        </Text>
      </div>
    </div>
  );
};
