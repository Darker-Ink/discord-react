import { useHasAnyModalOpen } from 'discord-mana';
import { useClientStore } from '@/shared/hooks/useClientStore';
import styles from './SystemBar.module.css';
import { WindowButtons } from './WindowButtons';

/** Lets the user move and close the window when the title bar isn't there, or is behind something. */
export const SystemBar = () => {
  const isConnected = useClientStore('session', ({ connection }) => connection === 'connected');
  const hasModal = useHasAnyModalOpen();

  if (isConnected && !hasModal) {
    return null;
  }

  return (
    <div className={styles.bar}>
      <WindowButtons />
    </div>
  );
};
