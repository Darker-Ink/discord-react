import { CloseButton, Heading } from 'discord-mana';
import styles from './MfaHeader.module.css';

interface MfaHeaderProps {
  subtitle: string | null;
  onClose: () => void;
}

export const MfaHeader = ({ subtitle, onClose }: MfaHeaderProps) => (
  <header className={styles.header}>
    <Heading variant="heading-xl/semibold" color="text-strong">
      Multi-Factor Authentication
    </Heading>

    {subtitle && <Heading variant="heading-lg/semibold">{subtitle}</Heading>}

    <div className={styles.close}>
      <CloseButton aria-label="Back to login" onClick={onClose} />
    </div>
  </header>
);
