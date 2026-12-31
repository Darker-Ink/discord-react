import clsx from 'clsx';
import { ChevronSmallDownIcon, LottieIcon, type LottieIconHandle } from 'discord-mana';
import { useEffect, useRef } from 'react';
import type { MICROPHONE } from '@/features/account-panel/lib/audioAnimations';
import styles from './AudioControl.module.css';
import { PanelButton } from './PanelButton';

interface AudioControlProps {
  animation: typeof MICROPHONE;
  isOff: boolean;
  label: string;
  optionsLabel: string;
  onToggle: () => void;
}

/** Turns the microphone or the sound off. The arrow next to it doesn't do anything yet. */
export const AudioControl = ({ animation, isOff, label, optionsLabel, onToggle }: AudioControlProps) => {
  const iconRef = useRef<LottieIconHandle>(null);
  const wasOffRef = useRef(isOff);
  const hoverMarker = isOff ? 'hoverOff' : 'hoverOn';

  useEffect(() => {
    if (wasOffRef.current !== isOff) {
      wasOffRef.current = isOff;
      iconRef.current?.play(isOff ? 'turnOff' : 'turnOn');
    }
  }, [isOff]);

  return (
    <div className={clsx(styles.control, isOff && styles.off)}>
      <PanelButton
        className={styles.toggle}
        label={label}
        aria-pressed={isOff}
        onClick={onToggle}
        onMouseEnter={() => iconRef.current?.play(hoverMarker)}
        onMouseLeave={() => iconRef.current?.stopIfPlaying(hoverMarker)}
      >
        <LottieIcon
          ref={iconRef}
          animationData={animation.load}
          markers={animation.markers}
          initialMarker={isOff ? 'turnOn' : 'turnOff'}
          className={styles.icon}
        />
      </PanelButton>

      <PanelButton className={styles.options} label={optionsLabel}>
        <ChevronSmallDownIcon size="xs" color="currentColor" className={styles.icon} />
      </PanelButton>
    </div>
  );
};
