import { intl, t } from '@discord/i18n';
import { Heading } from 'discord-mana';
import { NitroMark } from '@/shared/components/NitroMark';
import styles from './ColorThemesTitle.module.css';

interface ColorThemesTitleProps {
  isInSettings?: boolean;
}

export const ColorThemesTitle = ({ isInSettings = false }: ColorThemesTitleProps) => (
  <div className={isInSettings ? undefined : styles.spaced}>
    <div className={styles.title}>
      <Heading
        variant={isInSettings ? 'body-md/semibold' : 'body-md/medium'}
        color={isInSettings ? 'text-default' : 'text-strong'}
      >
        {intl.string(t.USER_SETTINGS_APPEARANCE_GRADIENT_THEME_TITLE_REFRESH)}
      </Heading>

      <NitroMark size="xs" color={isInSettings ? 'var(--text-default)' : 'var(--icon-strong)'} />
    </div>

    <Heading variant="body-sm/normal" color="text-subtle">
      {intl.string(t.CLIENT_THEMES_EDITOR_GRADIENT_DESCRIPTION_SETTINGS)}
    </Heading>
  </div>
);
