import { MemberListItem, type APIMemberListMember } from 'discord-mana';
import { UserMenu } from '@/features/user-menu';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useMember, useUser } from '@/shared/hooks/useEntities';
import { useVisibleUser, useVisibleUserParts } from '@/shared/hooks/useVisibleUser';
import { getVisibleMember } from '@/shared/lib/visibleUser';
import type { User } from '@discord/core';
import styles from './FriendInServerRow.module.css';

interface FriendInServerRowProps {
  userId: string;
  guildId: string;
  isOwner: boolean;
}

const Row = ({ user, guildId, isOwner }: Omit<FriendInServerRowProps, 'userId'> & { user: User }) => {
  const parts = useVisibleUserParts();
  const member = useMember(guildId, user.id);

  const { openContextMenu, contextMenu } = useContextMenu((props) => (
    <UserMenu {...props} userId={user.id} guildId={guildId} channelId={null} />
  ));

  return (
    <>
      <MemberListItem
        className={styles.friend}
        user={useVisibleUser(user)}
        member={member ? (getVisibleMember(member, parts) as APIMemberListMember) : null}
        presence={null}
        status={null}
        guildId={guildId}
        isOwner={isOwner}
        onContextMenu={openContextMenu}
      />

      {contextMenu}
    </>
  );
};

export const FriendInServerRow = ({ userId, ...props }: FriendInServerRowProps) => {
  const user = useUser(userId);

  return user && <Row {...props} user={user} />;
};
