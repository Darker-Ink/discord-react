import { PulseGradientRive } from 'discord-mana';
import styles from './CallLights.module.css';

/** The purple light from below on an empty call. It moves once the animation is there. */
export const CallLights = () => (
  <div className={styles.lights} aria-hidden>
    <div className={styles.dark} />
    <div className={styles.pink} />
    <div className={styles.arc} />
    <div className={styles.bright} />
    <PulseGradientRive className={styles.animation} />
  </div>
);
