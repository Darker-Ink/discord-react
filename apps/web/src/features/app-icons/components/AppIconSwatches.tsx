import { intl, t } from '@discord/i18n';
import { useAppIcon } from '@/features/app-icons/hooks/useAppIcon';
import { pickAppIcon } from '@/features/app-icons/lib/appIcon';
import { APP_ICONS, DEFAULT_ICON_ID } from '@/features/app-icons/lib/icons';
import { SwatchGroup } from '@/shared/components/Swatches';
import { AppIconSwatch } from './AppIconSwatch';

interface AppIconSwatchesProps {
  size?: number;

  /** Only the default one can be picked. */
  isLocked?: boolean;
}

export const AppIconSwatches = ({ size, isLocked = false }: AppIconSwatchesProps) => {
  const shown = useAppIcon();

  return (
    <SwatchGroup label={intl.string(t.USER_SETTINGS_APPEARANCE_IN_APP_ICON_TITLE)} size={size}>
      {APP_ICONS.map((icon) => (
        <AppIconSwatch
          key={icon.id}
          icon={icon}
          isSelected={icon.id === shown.id}
          isDisabled={isLocked && icon.id !== DEFAULT_ICON_ID}
          onSelect={() => pickAppIcon(icon.id)}
        />
      ))}
    </SwatchGroup>
  );
};
