import {
  getInheritedNotificationLevel,
  NotificationLevel,
  Permissions,
  ThreadMemberFlags,
  type Channel,
} from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { Menu, MenuGroup, MenuItem, StarIcon, WindowLaunchIcon } from 'discord-mana';
import { channelModals } from '@/features/channels/modals';
import { openThread } from '@/features/threads/lib/openThread';
import { joinThread, reopenThread } from '@/features/threads/lib/threadActions';
import { useCanSend } from '@/shared/hooks/useCanSend';
import { openHeaderPopoutNext } from '@/shared/hooks/useHeaderPopout';
import { useDeveloperMode } from '@/shared/hooks/useDeveloperMode';
import { useCurrentUser, useGuild, useGuildSettings } from '@/shared/hooks/useEntities';
import { useIsPost } from '@/shared/hooks/useIsPost';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { client } from '@/shared/lib/client';
import { renderCopyItem } from '@/shared/lib/renderCopyItem';
import { renderMuteItem } from '@/shared/lib/renderMuteItem';
import { renderNotificationItem } from '@/shared/lib/renderNotificationItem';
import { getChannelLink } from '@/shared/lib/routes';
import { useUnreadIdsInside } from '@/features/channel-list/hooks/useUnreadIdsInside';

interface ThreadMenuProps {
  thread: Channel;

  /** Adds what the full view has buttons for. */
  isInPanel?: boolean;

  onClose: () => void;
}

const FLAGS = [
  { level: NotificationLevel.AllMessages, flag: ThreadMemberFlags.AllMessages },
  { level: NotificationLevel.OnlyMentions, flag: ThreadMemberFlags.OnlyMentions },
  { level: NotificationLevel.Nothing, flag: ThreadMemberFlags.Nothing },
];

/** What the user can do with a thread. Items without an action don't do anything yet. */
export const ThreadMenu = ({ thread, isInPanel = false, onClose }: ThreadMenuProps) => {
  const { id, member, owner_id: ownerId, guild_id: guildId = '', thread_metadata: metadata } = thread;
  const { can } = usePermissions(id);
  const isOwner = useCurrentUser()?.id === ownerId;
  const guild = useGuild(guildId);
  const settings = useGuildSettings(guildId);
  const unreadIds = useUnreadIdsInside(guildId, id);
  const isDeveloper = useDeveloperMode();
  const canSend = useCanSend(thread);
  const isPost = useIsPost(thread);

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
          action={() => void client.readStates.markRead(id)}
        />

        {isInPanel && (
          <MenuItem
            id="open"
            label={intl.string(t.OPEN_IN_FULL_VIEW)}
            action={() => openThread(thread, { isFullView: true })}
          />
        )}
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

      {isInPanel && (
        <MenuGroup>
          <MenuItem
            id="pins"
            label={intl.string(t.PINS)}
            icon={WindowLaunchIcon}
            action={() => {
              openThread(thread, { isFullView: true });
              openHeaderPopoutNext('pins');
            }}
          />
        </MenuGroup>
      )}

      {member && (
        <MenuGroup>
          {renderMuteItem({
            target: isPost ? 'post' : 'thread',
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
