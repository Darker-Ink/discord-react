import type { ReactNode } from 'react';
import type { IconProps } from 'discord-mana';

const createIcon = (name: string, shapes: ReactNode) => {
  const Icon = ({ className }: IconProps<'color'>) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      {shapes}
    </svg>
  );

  Icon.displayName = name;

  return Icon;
};

export const WindowsIcon = createIcon(
  'WindowsIcon',
  <path d="M3 3h8.5v8.5H3zM12.5 3H21v8.5h-8.5zM3 12.5h8.5V21H3zM12.5 12.5H21V21h-8.5z" />,
);

export const AndroidIcon = createIcon(
  'AndroidIcon',
  <path
    fillRule="evenodd"
    d="M6.4 5.2a.6.6 0 0 1 1-.6L9 7.3a10 10 0 0 1 6 0l1.600-2.700a.6.6 0 0 1 1 .6L16 7.800A9.500 9.500 0 0 1 21.500 16h-19A9.500 9.500 0 0 1 8 7.800zM7.500 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2m9 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2"
  />,
);

/** A penguin. */
export const LinuxIcon = createIcon(
  'LinuxIcon',
  <path
    fillRule="evenodd"
    d="M12 2c-2.700 0-4 2-4 4.500 0 2.300-.6 3.400-1.700 5C5 13.400 4.500 15 4.700 16.700l-1.900 2.400c-.5.700-.1 1.500.7 1.700l3.700 1c1 .3 2-.2 2.400-1.100h4.800c.4.900 1.400 1.400 2.400 1.100l3.700-1c.8-.2 1.200-1 .7-1.700l-1.900-2.400c.2-1.700-.3-3.300-1.600-5.200-1.100-1.600-1.700-2.700-1.700-5C16 4 14.700 2 12 2m-1.500 3.200a.9.9 0 1 1 0 1.800.9.900 0 0 1 0-1.800m3 0a.9.9 0 1 1 0 1.800.9.900 0 0 1 0-1.800M12 7.500l1.700 1.200L12 10l-1.700-1.300zm0 4c2.300 0 4 2.300 4 4.900 0 1.300-.4 2.200-1 2.800H9c-.6-.6-1-1.500-1-2.800 0-2.600 1.700-4.900 4-4.900"
  />,
);
