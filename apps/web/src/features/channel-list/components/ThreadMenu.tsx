import {
  getInheritedNotificationLevel,
  NotificationLevel,
  Permissions,
  ThreadMemberFlags,
  type Channel,
} from '@discord-react/core';
import { Menu, MenuGroup, MenuItem, StarIcon } from 'discord-mana';
import { channelModals } from '@/features/channels/modals';
import { joinThread, reopenThread } from '@/features/threads/lib/threadActions';
import { useCanSend } from '@/shared/hooks/useCanSend';
import { useDeveloperMode } from '@/shared/hooks/useDeveloperMode';
import { useCurrentUser, useGuild, useGuildSettings } from '@/shared/hooks/useEntities';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { client } from '@/shared/lib/client';
import { renderCopyItem } from '@/shared/lib/renderCopyItem';
import { renderMuteItem } from '@/shared/lib/renderMuteItem';
import { renderNotificationItem } from '@/shared/lib/renderNotificationItem';
import { getChannelLink } from '@/shared/lib/routes';
import { useUnreadIdsInside } from '@/features/channel-list/hooks/useUnreadIdsInside';

interface ThreadMenuProps {
  thread: Channel;
  onClose: () => void;
}

const FLAGS = [
  { level: NotificationLevel.AllMessages, flag: ThreadMemberFlags.AllMessages },
  { level: NotificationLevel.OnlyMentions, flag: ThreadMemberFlags.OnlyMentions },
  { level: NotificationLevel.Nothing, flag: ThreadMemberFlags.Nothing },
];

/** What the user can do with a thread. Items without an action don't do anything yet. */
export const ThreadMenu = ({ thread, onClose }: ThreadMenuProps) => {
  const { id, member, owner_id: ownerId, guild_id: guildId = '', thread_metadata: metadata } = thread;
  const { can } = usePermissions(id);
  const isOwner = useCurrentUser()?.id === ownerId;
  const guild = useGuild(guildId);
  const settings = useGuildSettings(guildId);
  const unreadIds = useUnreadIdsInside(guildId, id);
  const isDeveloper = useDeveloperMode();
  const canSend = useCanSend(thread);

  const isModerator = can(Permissions.ManageThreads);
  const isLocked = metadata?.locked ?? false;
  const canEdit = isModerator || isOwner;
  const canClose = isModerator || (isOwner && !isLocked);
  const canReopen = isModerator || (canSend && !isLocked);
  const inheritedLevel = guild ? getInheritedNotificationLevel(thread, settings, guild) : NotificationLevel.AllMessages;
  const flags = member?.flags ?? 0;

  return (
    <Menu navId="thread-menu" aria-label="Thread actions" onClose={onClose} onSelect={onClose}>
      <MenuGroup>{!member && <MenuItem id="join" label="Join Thread" action={() => void joinThread(id)} />}</MenuGroup>

      <MenuGroup>
        <MenuItem
          id="mark-read"
          label="Mark As Read"
          disabled={unreadIds.length === 0}
          action={() => void client.guilds.markRead(unreadIds)}
        />
      </MenuGroup>

      <MenuGroup>
        <MenuItem id="favorite" label="Add to Favorites" iconLeft={StarIcon} />
      </MenuGroup>

      <MenuGroup>
        {metadata?.archived
          ? canReopen && <MenuItem id="reopen" label="Open Thread" action={() => void reopenThread(id)} />
          : canClose && (
              <MenuItem id="close" label="Close Thread" action={() => void client.threads.setArchived(id, true)} />
            )}

        {isModerator && (
          <MenuItem
            id="lock"
            label={isLocked ? 'Unlock Thread' : 'Lock Thread'}
            action={() => void client.threads.setLocked(id, !isLocked)}
          />
        )}

        {canEdit && <MenuItem id="edit" label="Edit Thread" />}
        {renderCopyItem('Copy Link', getChannelLink(guildId, id))}
      </MenuGroup>

      {member && (
        <MenuGroup>
          {renderMuteItem({
            name: 'Thread',
            settings: { muted: false, ...member },
            onChange: (muted, duration) => void client.threads.setMuted(id, muted, duration),
          })}

          {renderNotificationItem({
            level: FLAGS.find(({ flag }) => flags & flag)?.level ?? inheritedLevel,
            showsLevel: false,

            onChange: (level) => {
              const option = FLAGS.find((item) => item.level === level);

              if (option) {
                void client.threads.setNotificationFlag(id, option.flag);
              }
            },
          })}
        </MenuGroup>
      )}

      <MenuGroup>
        {isModerator && (
          <MenuItem
            id="delete"
            label="Delete Thread"
            color="danger"
            action={() => void channelModals.deleteChannel.open({ channel: thread })}
          />
        )}
      </MenuGroup>

      <MenuGroup>
        {member && <MenuItem id="leave" label="Leave Thread" action={() => void client.threads.leave(id)} />}
      </MenuGroup>

      <MenuGroup>{isDeveloper && renderCopyItem('Copy Thread ID', id)}</MenuGroup>
    </Menu>
  );
};
