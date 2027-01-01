import { intl, t } from '@discord/i18n';
import { isThemeLight, Switch, useThemeContext } from 'discord-mana';
import darkPicture from '@/features/server-settings/pages/boost-perks/assets/boost-progress-dark.png';
import lightPicture from '@/features/server-settings/pages/boost-perks/assets/boost-progress-light.png';
import { boostPerksDraft } from '@/features/server-settings/pages/boost-perks/lib/boostPerksValues';
import { PerkColumns } from './PerkColumns';
import styles from './ProgressBarSection.module.css';

interface ProgressBarSectionProps {
  isShown: boolean;
  disabled: boolean;
}

export const ProgressBarSection = ({ isShown, disabled }: ProgressBarSectionProps) => {
  const { theme } = useThemeContext();

  return (
    <PerkColumns
      picture={
        <img
          className={styles.picture}
          src={isThemeLight(theme) ? lightPicture : darkPicture}
          alt={intl.string(t.GUILD_SETTINGS_PREMIUM_PROGRESS_BAR_IMG_ALT)}
        />
      }
    >
      <Switch
        label={intl.string(t.GUILD_SETTINGS_PREMIUM_PROGRESS_BAR_TITLE)}
        description={intl.string(t.GUILD_SETTINGS_PREMIUM_PROGRESS_BAR_DESCRIPTION_V2)}
        checked={isShown}
        disabled={disabled}
        onChange={(isOn) => boostPerksDraft.change({ premium_progress_bar_enabled: isOn })}
      />
    </PerkColumns>
  );
};
