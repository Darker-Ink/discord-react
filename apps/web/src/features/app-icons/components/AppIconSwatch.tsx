import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { branding } from '@discord/settings';
import { Clickable, Tooltip, useListItem } from 'discord-mana';
import { useState } from 'react';
import { DEFAULT_ICON_ID, INKCORD_ICON, pickIconName, type AppIcon } from '@/features/app-icons/lib/icons';
import { SwatchSelection } from '@/shared/components/Swatches';
import styles from './AppIconSwatch.module.css';

interface AppIconSwatchProps {
  icon: AppIcon;
  isSelected: boolean;
  isDisabled: boolean;
  onSelect: () => void;
}

export const AppIconSwatch = ({ icon, isSelected, isDisabled, onSelect }: AppIconSwatchProps) => {
  const [name, setName] = useState(() => intl.string(icon.name));
  const isDiscord = branding.use('isDiscord');
  const listItemProps = useListItem(icon.id);

  return (
    <Tooltip text={name} onTooltipShow={() => setName(pickIconName(icon))}>
      <div className={styles.container}>
        <Clickable
          {...listItemProps}
          role="radio"
          aria-label={name}
          aria-checked={isSelected}
          aria-disabled={isDisabled}
          className={clsx(styles.icon, isSelected && styles.selected, isDisabled && styles.disabled)}
          onClick={isSelected || isDisabled ? undefined : onSelect}
        >
          <img
            src={icon.id === DEFAULT_ICON_ID && !isDiscord ? INKCORD_ICON : icon.source}
            alt={intl.string(t.SETTINGS_CUSTOM_APP_ICONS)}
            draggable={false}
            className={styles.picture}
          />
        </Clickable>

        {isSelected && <SwatchSelection />}
      </div>
    </Tooltip>
  );
};
