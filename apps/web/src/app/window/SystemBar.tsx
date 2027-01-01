import { useHasAnyModalOpen } from 'discord-mana';
import { useLayers } from '@/features/settings';
import { useClientStore } from '@/shared/hooks/useClientStore';
import styles from './SystemBar.module.css';
import { WindowButtons } from '@/shared/components/WindowButtons';

/** Lets the user move and close the window when the title bar isn't there, or is behind something. */
export const SystemBar = () => {
  const isConnected = useClientStore('session', ({ connection }) => connection === 'connected');
  const hasModal = useHasAnyModalOpen();
  const hasLayer = useLayers().length > 0;

  if (isConnected && !hasModal && !hasLayer) {
    return null;
  }

  return (
    <div className={styles.bar}>
      <WindowButtons />
    </div>
  );
};
