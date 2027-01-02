import { branding } from '@discord/settings';
import { ClydeIcon } from 'discord-mana';
import { OctopusIcon } from './OctopusIcon';

const SIZES = { sm: 18, md: 24 };

interface HomeLogoProps {
  size: keyof typeof SIZES;
  color?: string;
  className?: string;
}

/** The logo that stands for direct messages. */
export const HomeLogo = ({ size, color = 'var(--interactive-icon-default)', className }: HomeLogoProps) => {
  const isDiscord = branding.use('isDiscord');

  if (isDiscord) {
    return <ClydeIcon size={size} color={color} className={className} />;
  }

  return <OctopusIcon width={SIZES[size]} height={SIZES[size]} color={color} className={className} />;
};
