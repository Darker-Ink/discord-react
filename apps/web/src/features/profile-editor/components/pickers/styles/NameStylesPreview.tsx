import { HelpArticle } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import {
  getDisplayProfile,
  isThemeDark,
  Text,
  ThemeProvider,
  ThemeTypes,
  useProfileAssets,
  useThemeContext,
  UserProfileThemeContainer,
} from 'discord-mana';
import { useState } from 'react';
import { NameplateRow } from '@/features/profile-form/components/NameplateRow';
import { ProfilePreview } from '@/features/profile-form/components/preview/ProfilePreview';
import type { ProfileForm } from '@/features/profile-form/hooks/useProfileForm';
import { getShownProfile } from '@/features/profile-form/lib/shownProfile';
import { helpArticle } from '@/shared/lib/helpArticle';
import { NameSample } from './NameSample';
import { ThemeSwitch } from './ThemeSwitch';
import styles from './NameStylesPreview.module.css';

const BANNER_WIDTH = 413;

/** The banner of the main profile, far behind. */
const Backdrop = ({ form }: { form: ProfileForm }) => {
  const assets = useProfileAssets();
  const { user, profile } = getShownProfile(form);
  const displayProfile = getDisplayProfile(profile, null);
  const { banner } = displayProfile;

  const src =
    form.draft.banner?.dataUri ??
    (banner && assets.bannerURL({ userId: user.id, banner, canAnimate: false, size: BANNER_WIDTH }));

  return (
    src && (
      <UserProfileThemeContainer
        userId={user.id}
        displayProfile={displayProfile}
        themeType="MODAL_V2"
        className={styles.backdrop}
      >
        <div className={styles.banner} style={{ backgroundImage: `url(${src})` }} />
      </UserProfileThemeContainer>
    )
  );
};

/** The name in all the places it's seen, in the light and the dark theme. */
export const NameStylesPreview = ({ form }: { form: ProfileForm }) => {
  const { theme } = useThemeContext();
  const isDark = isThemeDark(theme);
  const [isShownDark, setIsShownDark] = useState(isDark);
  const shownTheme = isShownDark === isDark ? theme : isShownDark ? ThemeTypes.DARK : ThemeTypes.LIGHT;
  const shown = getShownProfile(form);

  return (
    <div className={styles.preview}>
      <Backdrop form={form} />

      <ThemeProvider theme={shownTheme}>
        {(className) => (
          <div className={clsx(styles.cards, className)} inert>
            <ProfilePreview isStatic isShort form={form} shown={shown} className={styles.profile} />
            <NameSample shown={shown} guildId={form.guildId} className={styles.message} />
            <NameplateRow shown={shown} className={styles.nameplate} />
          </div>
        )}
      </ThemeProvider>

      <div className={styles.footer}>
        <Text variant="body-xs/normal" color="text-muted">
          {intl.format(t.DISPLAY_NAME_STYLES_MODAL_THEME_TOGGLE_DESCRIPTION, {
            helpArticleLink: helpArticle(HelpArticle.DisplayNameStyles),
          })}
        </Text>

        <ThemeSwitch isDark={isShownDark} onChange={setIsShownDark} />
      </div>
    </div>
  );
};
