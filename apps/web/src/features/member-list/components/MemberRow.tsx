import { MemberListItem, useListItem, type APIMemberListMember, type APIResolvedChannel } from 'discord-mana';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser, useMember, useUser } from '@/shared/hooks/useEntities';
import { useIsUserTyping } from '@/shared/hooks/useIsTyping';
import { usePresence } from '@/shared/hooks/usePresence';
import { useVisibleUser, useVisibleUserParts } from '@/shared/hooks/useVisibleUser';
import { useVoicePresence } from '@/shared/hooks/useVoicePresence';
import { getVisibleMember } from '@/shared/lib/visibleUser';
import type { User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useHasLostAccess } from '@/features/member-list/hooks/useHasLostAccess';
import { UserMenu } from '@/features/user-menu';

interface MemberRowProps {
  /** Missing while the row is loading. */
  userId: string | null | undefined;

  channelId: string;

  /** Null in a group DM. */
  guildId: string | null;

  isOwner: boolean;

  /** Where it is in the list, for the arrow keys. */
  index: number;
}

const LoadedRow = ({ user, channelId, guildId, isOwner, index }: Omit<MemberRowProps, 'userId'> & { user: User }) => {
  const parts = useVisibleUserParts();
  const member = useMember(guildId, user.id);
  const presence = usePresence(user.id, guildId);
  const { voiceChannel, applicationStream } = useVoicePresence(user.id, guildId);
  const itemProps = useListItem(String(index));
  const currentUser = useCurrentUser();
  const isTyping = useIsUserTyping(channelId, user.id);
  const hasLostAccess = useHasLostAccess(channelId, user.id);
  const nickname = useClientStore('relationships', ({ relationships }) => relationships[user.id]?.nickname);

  const { openContextMenu, contextMenu } = useContextMenu((props) => (
    <UserMenu {...props} userId={user.id} guildId={guildId} channelId={channelId} />
  ));

  return (
    <>
      <MemberListItem
        user={useVisibleUser(user)}
        member={member ? (getVisibleMember(member, parts) as APIMemberListMember) : null}
        presence={presence ?? null}
        applicationStream={applicationStream}
        voiceChannel={voiceChannel as APIResolvedChannel | undefined}
        nick={guildId ? undefined : (nickname ?? null)}
        guildId={guildId}
        channelId={channelId}
        currentUser={currentUser}
        isOwner={isOwner}
        ownerTooltipText={guildId ? undefined : intl.string(t.GROUP_OWNER)}
        lostPermissionTooltipText={hasLostAccess ? intl.string(t.THREAD_MEMBER_WITHOUT_ACCESS) : undefined}
        isTyping={isTyping}
        shouldAnimateStatus
        onContextMenu={openContextMenu}
        itemProps={itemProps}
      />

      {contextMenu}
    </>
  );
};

export const MemberRow = ({ userId, ...props }: MemberRowProps) => {
  const user = useUser(userId);

  return user ? <LoadedRow {...props} user={user} /> : <MemberListItem user={null} />;
};
