import clsx from 'clsx';
import { Text, type IconProps } from 'discord-mana';
import type { ComponentType } from 'react';
import styles from './DemoMenu.module.css';

interface DemoMenuProps {
  items: { icon: ComponentType<IconProps<'color'>>; label: string; isHighlighted: boolean }[];
  className: string;
}

/** A picture of a menu, to show which item to press. */
export const DemoMenu = ({ items, className }: DemoMenuProps) => (
  <div className={clsx(styles.menu, className)}>
    {items.map(({ icon: Icon, label, isHighlighted }) => (
      <div key={label} className={clsx(styles.item, isHighlighted && styles.highlighted)}>
        <Icon size="xs" color="currentColor" />

        <Text variant="body-sm/medium" color="text-default">
          {label}
        </Text>
      </div>
    ))}
  </div>
);
