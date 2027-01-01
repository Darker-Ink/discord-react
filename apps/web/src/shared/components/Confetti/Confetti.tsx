import { useContext, useEffect, useRef, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { AccessibilityPreferencesContext } from 'discord-mana';
import styles from './Confetti.module.css';
import { throwConfetti, type ConfettiOptions } from './throwConfetti';

interface ConfettiProps extends ConfettiOptions {
  /** It comes from the upper corners of this. */
  targetRef: RefObject<HTMLElement | null>;
}

/** Flies once when it appears, unless motion is reduced. */
export const Confetti = ({ targetRef, count, spread }: ConfettiProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { reducedMotion } = useContext(AccessibilityPreferencesContext);
  const isStill = reducedMotion.enabled;

  useEffect(() => {
    if (!isStill && canvasRef.current && targetRef.current) {
      return throwConfetti(canvasRef.current, targetRef.current.getBoundingClientRect(), { count, spread });
    }
  }, [isStill, targetRef, count, spread]);

  return createPortal(<canvas ref={canvasRef} className={styles.confetti} aria-hidden />, document.body);
};
