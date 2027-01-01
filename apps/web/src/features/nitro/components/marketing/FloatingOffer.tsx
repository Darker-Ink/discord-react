import { clsx } from 'clsx';
import { GiveNitroButton } from '@/features/nitro/components/GiveNitroButton';
import { GetNitroButton } from './GetNitroButton';
import styles from './FloatingOffer.module.css';

/** The buttons of the page once those at its top are out of view. */
export const FloatingOffer = ({ isShown }: { isShown: boolean }) => (
  <div className={clsx(styles.offer, isShown && styles.shown)} inert={!isShown}>
    <div className={styles.buttons}>
      <GetNitroButton hasIcon className={styles.button} />
      <GiveNitroButton className={styles.button} />
    </div>
  </div>
);
