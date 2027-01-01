import { intl, t } from '@discord/i18n';
import { Button, hex2int } from 'discord-mana';
import type { ProfileForm } from '@/features/settings/pages/profiles/hooks/useProfileForm';
import { useAvatarColors } from '@/features/settings/pages/profiles/hooks/useAvatarColors';
import { ColorButton } from './ColorButton';
import { ProfileSection } from './ProfileSection';
import styles from './ColorSections.module.css';

/** The color behind the avatar, in place of a banner. */
export const BannerColorSection = ({ form }: { form: ProfileForm }) => {
  const { draft, saved, change } = form;
  const suggested = useAvatarColors(form);

  return (
    <ProfileSection title={intl.string(t.USER_SETTINGS_BANNER_COLOR_TITLE)}>
      <ColorButton
        color={draft.accentColor ?? saved.accentColor ?? hex2int(suggested[0])}
        suggestedColors={suggested}
        onChange={(accentColor) => change({ accentColor })}
      />
    </ProfileSection>
  );
};

interface ThemeSectionProps {
  form: ProfileForm;
  isDisabled?: boolean;

  /** The colors of the main profile, which a server's profile has until it gets its own. */
  inheritedColors?: [number, number] | null;
}

/** The two colors of the whole profile. */
export const ThemeSection = ({ form, isDisabled, inheritedColors }: ThemeSectionProps) => {
  const { draft, saved, guildId, change } = form;
  const suggested = useAvatarColors(form);
  const own = draft.themeColors === undefined ? saved.themeColors : draft.themeColors;
  const [primary, accent] = own ?? inheritedColors ?? [hex2int(suggested[0]), hex2int(suggested[1] ?? suggested[0])];

  return (
    <ProfileSection title={intl.string(t.USER_SETTINGS_PROFILE_THEME)} isNitro isDisabled={isDisabled}>
      <div className={styles.colors}>
        <ColorButton
          color={primary}
          suggestedColors={suggested}
          label={intl.string(t.USER_SETTINGS_PROFILE_THEME_PRIMARY)}
          onChange={(color) => change({ themeColors: [color, accent] })}
        />

        <ColorButton
          color={accent}
          suggestedColors={suggested}
          label={intl.string(t.USER_SETTINGS_PROFILE_THEME_ACCENT)}
          onChange={(color) => change({ themeColors: [primary, color] })}
        />

        {guildId && own && (
          <Button
            variant="secondary"
            size="sm"
            className={styles.reset}
            text={intl.string(t.USER_SETTINGS_RESET_PROFILE_THEME)}
            onClick={() => change({ themeColors: null })}
          />
        )}
      </div>
    </ProfileSection>
  );
};
