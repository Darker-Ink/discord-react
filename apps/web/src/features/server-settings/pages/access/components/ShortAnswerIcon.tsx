import type { IconProps } from 'discord-mana';

const SIZES: Record<string, number> = { xxs: 12, xs: 16, sm: 20, md: 24 };

/** One that Discord has besides its icon set. */
export const ShortAnswerIcon = ({ size = 'md' }: Pick<IconProps, 'size'>) => {
  const pixels = SIZES[String(size)];

  return (
    <svg aria-hidden width={pixels} height={pixels} viewBox="0 0 17 16" fill="currentColor">
      <rect y="5" width="16" height="2" rx="1" />
      <rect y="9" width="8" height="2" rx="1" />
    </svg>
  );
};
