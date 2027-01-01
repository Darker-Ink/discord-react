import {
  Avatar,
  AvatarSizes,
  getAvatarDecoration,
  getAvatarSize,
  isThemeDark,
  StatusBackdropColors,
  StatusTypes,
  useProfileAssets,
  useUserProfileThemeContext,
  type AvatarSize,
} from 'discord-mana';
import type { ShownProfile } from '@/features/settings/pages/profiles/lib/shownProfile';
import { usePresence } from '@/shared/hooks/usePresence';

/** Decorations are bigger than the avatar under them. */
const DECORATION_SCALE = 1.2;

interface PreviewPictureProps {
  shown: ShownProfile;
  size?: AvatarSize;
  hasStatus?: boolean;
  className?: string;
}

/** The avatar with its decoration and status. */
export const PreviewPicture = ({
  shown: { user, member, displayProfile },
  size = AvatarSizes.SIZE_80,
  hasStatus = true,
  className,
}: PreviewPictureProps) => {
  const pixels = getAvatarSize(size);
  const assets = useProfileAssets();
  const { theme, primaryColor } = useUserProfileThemeContext();
  const status = usePresence(user.id)?.status ?? StatusTypes.OFFLINE;
  const decoration = getAvatarDecoration(user, member);
  const backdrop = isThemeDark(theme) ? StatusBackdropColors.BLACK : StatusBackdropColors.WHITE;

  return (
    <Avatar
      size={size}
      src={assets.profileAvatarURL({
        user,
        guildId: displayProfile.guildId,
        memberAvatar: member?.avatar,
        canAnimate: true,
        size: pixels,
      })}
      avatarDecoration={
        decoration && assets.avatarDecorationURL({ decoration, canAnimate: true, size: pixels * DECORATION_SCALE })
      }
      imageClassName={className}
      aria-label={user.username}
      status={hasStatus ? status : undefined}
      statusTooltip={false}
      statusBackdropColor={primaryColor === null ? null : backdrop}
    />
  );
};
