import { GuildFeature, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { BoostGemIcon, Button, ImagePlusIcon, isThemeDark, useThemeContext } from 'discord-mana';
import { openServerSettings } from '@/features/server-settings';
import darkHeader from '@/features/server-guide/assets/header-dark.svg';
import lightHeader from '@/features/server-guide/assets/header-light.svg';
import { useCanEdit } from '@/features/server-guide/hooks/useCanEdit';
import { getGuideHeaderURL } from '@/shared/lib/cdn';
import styles from './GuideBanner.module.css';

/** The picture at the top. Who manages the guide can change it. */
export const GuideBanner = ({ guild }: { guild: Guild }) => {
  const isDark = isThemeDark(useThemeContext().theme);
  const canEdit = useCanEdit(guild);
  const image = getGuideHeaderURL(guild);
  const canHaveImage = guild.features.includes(GuildFeature.Banner);

  return (
    <div className={styles.banner}>
      <div
        className={clsx(styles.image, !image && styles.placeholder)}
        style={{ backgroundImage: `url("${image ?? (isDark ? darkHeader : lightHeader)}")` }}
      />

      {canEdit && (
        <div className={styles.edit}>
          <Button
            variant={canHaveImage ? 'overlay-secondary' : 'expressive'}
            icon={canHaveImage ? ImagePlusIcon : BoostGemIcon}
            text={intl.string(canHaveImage ? t.EDIT_IMAGE : t.PREMIUM_GUILD_UNLOCK_WTH_BOOSTING_CTA)}
            onClick={() => openServerSettings(guild.id)}
          />
        </div>
      )}
    </div>
  );
};
