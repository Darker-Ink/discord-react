import {
  AnimatedAvatar,
  AvatarSizes,
  CDN_URL,
  getAvatarDecoration,
  getAvatarSize,
  StatusTypes,
  useProfileAssets,
  type APIProfileUser,
  type AvatarSize,
  type StatusType,
} from 'discord-mana';

/** Decorations are bigger than the avatar under them. */
const DECORATION_SCALE = 1.2;

interface UserAvatarProps {
  /** Pass it through `useVisibleUser` first. */
  user: APIProfileUser;

  /** Where the avatar is, for someone on another server. */
  cdn?: string;

  size?: AvatarSize;

  /** Leave it out to show no status. */
  status?: StatusType;

  isMobile?: boolean;
  isTyping?: boolean;

  /** Plays animated avatars and decorations. */
  isAnimated?: boolean;

  hasStatusTooltip?: boolean;
  className?: string;
}

/** Someone's avatar with their decoration and status. It's hidden from screen readers, so put their name next to it. */
export const UserAvatar = ({
  user,
  cdn,
  size = AvatarSizes.SIZE_32,
  status,
  isMobile,
  isTyping,
  isAnimated = false,
  hasStatusTooltip = false,
  className,
}: UserAvatarProps) => {
  const assets = useProfileAssets();
  const decoration = getAvatarDecoration(user);
  const pixels = getAvatarSize(size);
  const url = assets.profileAvatarURL({ user, canAnimate: isAnimated, size: pixels });

  return (
    <AnimatedAvatar
      className={className}
      size={size}
      src={cdn ? url.replace(CDN_URL, cdn) : url}
      avatarDecoration={
        decoration &&
        assets.avatarDecorationURL({ decoration, canAnimate: isAnimated, size: pixels * DECORATION_SCALE })
      }
      status={status}
      isMobile={isMobile && status === StatusTypes.ONLINE}
      isTyping={isTyping}
      statusTooltip={hasStatusTooltip}
      aria-hidden
    />
  );
};
