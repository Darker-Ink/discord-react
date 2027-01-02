import { DISCORD_ENDPOINTS, type SavedAccount } from '@discord/core';
import type { AvatarSize } from 'discord-mana';
import { UserAvatar } from '@/shared/components/UserAvatar';

interface AccountAvatarProps {
  account: SavedAccount;
  size: AvatarSize;
}

/** Of an account on this device, from the server where it is. */
export const AccountAvatar = ({ account, size }: AccountAvatarProps) => (
  <UserAvatar user={account} cdn={(account.server?.endpoints ?? DISCORD_ENDPOINTS).cdn} size={size} />
);
