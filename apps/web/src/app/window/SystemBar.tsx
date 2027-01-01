import { useHasAnyModalOpen } from 'discord-mana';
import { useRoute } from 'wouter';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { SETTINGS_PATH } from '@/shared/lib/routes';
import styles from './SystemBar.module.css';
import { WindowButtons } from './WindowButtons';

/** Lets the user move and close the window when the title bar isn't there, or is behind something. */
export const SystemBar = () => {
  const isConnected = useClientStore('session', ({ connection }) => connection === 'connected');
  const hasModal = useHasAnyModalOpen();
  const [isInSettings] = useRoute(SETTINGS_PATH);

  if (isConnected && !hasModal && !isInSettings) {
    return null;
  }

  return (
    <div className={styles.bar}>
      <WindowButtons />
    </div>
  );
};
