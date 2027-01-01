import { SOUND_ICONS } from '@/features/call/lib/soundIcon';

interface SoundIconProps {
  problem: keyof typeof SOUND_ICONS;
  className?: string;
}

/** Why someone isn't heard, or doesn't hear others. */
export const SoundIcon = ({ problem, className }: SoundIconProps) => {
  const Icon = SOUND_ICONS[problem];

  return <Icon className={className} size="xs" color="currentColor" />;
};
