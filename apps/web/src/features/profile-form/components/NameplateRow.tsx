import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import {
  Avatar,
  AvatarSizes,
  DisplayNameEffectDisplayTypes,
  getNameplate,
  getUserDisplayName,
  isThemeDark,
  Nameplate,
  NameplatePlacements,
  StatusTypes,
  Text,
  useDisplayNameStyles,
  useThemeContext,
  UserGuildTag,
  UserNameWithEffects,
} from 'discord-mana';
import { useRef } from 'react';
import type { ShownProfile } from '@/features/profile-form/lib/shownProfile';
import darkAvatar from '@/features/wishlist/assets/nameplate-avatar-dark.png';
import lightAvatar from '@/features/wishlist/assets/nameplate-avatar-light.png';
import { PreviewPicture } from './PreviewPicture';
import styles from './NameplateRow.module.css';

interface NameplateRowProps {
  shown: ShownProfile;

  /** The nameplate moves. */
  isHighlighted?: boolean;

  /** A gray row without a name takes the place of the user's. */
  isPlaceholder?: boolean;

  className?: string;
}

/** The user's row in the member list, with the nameplate behind it. */
export const NameplateRow = ({ shown, isHighlighted = true, isPlaceholder = false, className }: NameplateRowProps) => {
  const { user, member } = shown;
  const personRef = useRef<HTMLDivElement>(null);
  const isDark = isThemeDark(useThemeContext().theme);
  const nameplate = getNameplate(user, member);
  const nameStyles = useDisplayNameStyles(user, member);
  const name = getUserDisplayName(user, member?.nick);

  return (
    <div
      className={clsx(styles.row, className)}
      role="img"
      aria-label={
        nameplate
          ? intl.formatToPlainString(t.COLLECTIBLES_NAMEPLATE_PREVIEW_A11Y, { a11y_text: nameplate.label })
          : intl.string(t.COLLECTIBLES_NAMEPLATE_MEMBER_LIST_PREVIEW_A11Y)
      }
      inert
    >
      <Nameplate
        nameplate={nameplate}
        hovered={isHighlighted}
        placement={NameplatePlacements.PREVIEW}
        content={isPlaceholder ? undefined : personRef}
      />

      <div className={clsx(styles.person, styles.placeholder, isPlaceholder && styles.visible)}>
        <Avatar
          src={isDark ? darkAvatar : lightAvatar}
          size={AvatarSizes.SIZE_32}
          status={StatusTypes.ONLINE}
          statusColor={isDark ? '#706f74' : '#aaaab2'}
          aria-hidden
        />

        <div className={styles.name} />
      </div>

      <div className={clsx(styles.person, !isPlaceholder && styles.visible)}>
        <div ref={personRef} className={styles.names}>
          <PreviewPicture shown={shown} size={AvatarSizes.SIZE_32} hasStatus={false} />

          <Text variant="body-md/medium" color="currentColor" lineClamp={1}>
            {nameStyles ? (
              <UserNameWithEffects
                userName={name}
                displayNameStyles={nameStyles}
                effectDisplayType={DisplayNameEffectDisplayTypes.ANIMATED}
                loop
              />
            ) : (
              name
            )}
          </Text>

          <UserGuildTag primaryGuild={user.primary_guild} className={styles.tag} disableGuildProfile />
        </div>
      </div>
    </div>
  );
};
