import { Heading, Text } from 'discord-mana';
import { useDiscoveryStatus } from '@/features/server-settings/pages/access/hooks/useDiscoveryStatus';
import styles from './PartTitle.module.css';

interface PartTitleProps {
  title: string;
  description: string;
}

export const PartTitle = ({ title, description }: PartTitleProps) => (
  <div>
    <Heading className={styles.title} variant="body-md/semibold" color="text-strong">
      {title}
    </Heading>

    <Text variant="body-sm/medium" color="text-subtle">
      {description}
    </Text>
  </div>
);

/** Marks what a server can't be listed without. Listed ones have it already. */
export const RequiredMark = () => {
  return useDiscoveryStatus() === 'ready' ? (
    <Text className={styles.required} tag="span" variant="body-xs/semibold" color="text-feedback-critical">
      *
    </Text>
  ) : null;
};

interface PartLabelProps {
  text: string;
  description?: string;
  isRequired?: boolean;
}

export const PartLabel = ({ text, description, isRequired = false }: PartLabelProps) => (
  <>
    <Heading className={styles.label} variant="body-xs/semibold" color="text-muted">
      {text}
      {isRequired && <RequiredMark />}
    </Heading>

    {description !== undefined && (
      <Text variant="body-sm/medium" color="text-subtle">
        {description}
      </Text>
    )}
  </>
);
