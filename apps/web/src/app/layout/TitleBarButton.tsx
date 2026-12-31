import { Clickable, Tooltip, type IconProps } from 'discord-mana';
import type { ComponentType } from 'react';
import styles from './TitleBarButton.module.css';

interface TitleBarButtonProps {
  icon: ComponentType<IconProps<'color'>>;
  label: string;
  onClick?: () => void;
}

export const TitleBarButton = ({ icon: Icon, label, onClick }: TitleBarButtonProps) => (
  <Tooltip text={label} position="bottom" ariaHidden>
    <Clickable className={styles.button} aria-label={label} onClick={onClick}>
      <Icon size="sm" color="currentColor" />
    </Clickable>
  </Tooltip>
);
