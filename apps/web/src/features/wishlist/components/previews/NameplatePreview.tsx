import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import {
  Avatar,
  AvatarSizes,
  getUserDisplayName,
  isThemeDark,
  Nameplate,
  StatusTypes,
  Text,
  useThemeContext,
  type APINameplateData,
  type APIProfileUser,
} from 'discord-mana';
import { useRef } from 'react';
import darkAvatar from '@/features/wishlist/assets/nameplate-avatar-dark.png';
import lightAvatar from '@/features/wishlist/assets/nameplate-avatar-light.png';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { usePresence } from '@/shared/hooks/usePresence';
import styles from './NameplatePreview.module.css';

interface NameplatePreviewProps {
  nameplate: APINameplateData;
  owner: APIProfileUser;
  isHighlighted: boolean;
  hasStatus?: boolean;
  className?: string;
}

/** A nameplate behind a row without a name, or behind the owner's own row while it's highlighted. */
export const NameplatePreview = ({
  nameplate,
  owner,
  isHighlighted,
  hasStatus = false,
  className,
}: NameplatePreviewProps) => {
  const nameRef = useRef<HTMLDivElement>(null);
  const isDark = isThemeDark(useThemeContext().theme);
  const status = usePresence(owner.id)?.status ?? StatusTypes.OFFLINE;

  return (
    <div
      className={clsx(styles.row, className)}
      role="img"
      aria-label={intl.formatToPlainString(t.COLLECTIBLES_NAMEPLATE_PREVIEW_A11Y, { a11y_text: nameplate.label })}
    >
      <Nameplate
        nameplate={nameplate}
        hovered={isHighlighted}
        placement="preview"
        content={isHighlighted ? nameRef : undefined}
      />

      <div className={styles.content}>
        <div ref={nameRef} className={clsx(styles.person, isHighlighted && styles.visible)}>
          <UserAvatar user={owner} size={AvatarSizes.SIZE_24} status={hasStatus ? status : undefined} isAnimated />

          <Text variant="body-sm/medium" color="currentColor" lineClamp={1}>
            {getUserDisplayName(owner)}
          </Text>
        </div>

        <div className={clsx(styles.person, !isHighlighted && styles.visible)}>
          <Avatar
            src={isDark ? darkAvatar : lightAvatar}
            size={AvatarSizes.SIZE_24}
            status={StatusTypes.ONLINE}
            statusColor={isDark ? '#706f74' : '#aaaab2'}
            aria-hidden
          />

          <div className={styles.name} />
        </div>
      </div>
    </div>
  );
};
