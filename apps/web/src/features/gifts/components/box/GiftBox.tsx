import { LottieAnimation } from 'discord-mana';
import { useState } from 'react';
import { loadGiftBox, type GiftBoxState } from '@/features/gifts/lib/giftBoxes';
import { useReducedMotion } from '@/shared/hooks/useReducedMotion';

interface GiftBoxProps {
  style: number;

  /** What it plays first. */
  state?: GiftBoxState;

  /** What it goes on with. Without this, the first one goes on. */
  next?: GiftBoxState;

  isPlaying?: boolean;
  className?: string;
}

/** The box that a gift is wrapped in. */
export const GiftBox = ({ style, state = 'action', next, isPlaying = true, className }: GiftBoxProps) => {
  const [hasFinished, setFinished] = useState(false);
  const isMotionReduced = useReducedMotion();

  const shown = hasFinished && next ? next : state;

  return (
    <LottieAnimation
      key={`${style}-${shown}`}
      className={className}
      importData={() => loadGiftBox(style, shown)}
      shouldAnimate={isPlaying && !isMotionReduced}
      loop={!next || hasFinished}
      onComplete={() => setFinished(true)}
    />
  );
};
