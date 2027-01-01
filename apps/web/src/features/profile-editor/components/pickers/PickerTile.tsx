import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { Clickable, DenyIcon, Text } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './PickerTile.module.css';

interface PickerTileProps {
  label?: string;
  isSelected: boolean;
  onSelect: () => void;
  className?: string;
  children: ReactNode;
}

export const PickerTile = ({ label, isSelected, onSelect, className, children }: PickerTileProps) => (
  <Clickable
    aria-label={label}
    aria-pressed={isSelected}
    className={clsx(styles.tile, isSelected && styles.selected, className)}
    onClick={onSelect}
  >
    {children}
  </Clickable>
);

interface NoneTileProps {
  isServer: boolean;
  isSelected: boolean;
  onSelect: () => void;
  className?: string;
}

/** Takes it off. In a server the one of the main profile comes back. */
export const NoneTile = ({ isServer, ...props }: NoneTileProps) => (
  <PickerTile {...props}>
    <DenyIcon size="md" color="currentColor" className={styles.icon} />

    <Text variant="body-xs/normal" color="text-strong">
      {intl.string(isServer ? t.USER_SETTINGS_COLLECTIBLES_USE_DEFAULT : t.NONE)}
    </Text>
  </PickerTile>
);
