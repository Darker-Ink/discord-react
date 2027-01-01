import { Permissions } from '@discord/core';
import { Avatar, AvatarSizes, Clickable, getAvatarSize, Text, useProfileAssets } from 'discord-mana';
import { moderationModals } from '@/features/moderation';
import type { Ban } from '@/features/server-settings/pages/bans/lib/banSearch';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { client } from '@/shared/lib/client';
import { BannedUserMenu } from './BannedUserMenu';
import styles from './BanRow.module.css';

const SIZE = AvatarSizes.SIZE_40;

/** Opens why someone is banned. */
export const BanRow = ({ guildId, ban: { user, reason } }: { guildId: string; ban: Ban }) => {
  const assets = useProfileAssets();
  const { openContextMenu, contextMenu } = useContextMenu((props) => <BannedUserMenu {...props} user={user} />);

  const open = () => {
    void moderationModals.banDetails.open({
      guildId,
      user,
      reason,
      canRevoke: client.permissions.canInGuild(guildId, Permissions.BanMembers),
    });
  };

  return (
    <>
      <Clickable className={styles.row} onClick={open} onContextMenu={openContextMenu}>
        <Avatar
          size={SIZE}
          src={assets.profileAvatarURL({ user, canAnimate: false, size: getAvatarSize(SIZE) })}
          aria-label={user.username}
        />

        <div className={styles.names}>
          <Text variant="body-md/semibold" color="text-strong">
            {user.global_name ?? user.username}
          </Text>

          {user.global_name && (
            <Text variant="body-sm/medium" color="text-default">
              {user.username}
            </Text>
          )}
        </div>
      </Clickable>

      {contextMenu}
    </>
  );
};
