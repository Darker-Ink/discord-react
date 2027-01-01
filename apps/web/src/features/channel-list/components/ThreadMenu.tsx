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

const getLockLabel = (isLocked: boolean, isPost: boolean) => {
  if (isLocked) {
    return isPost ? t.UNLOCK_FORUM_POST : t.UNLOCK_THREAD;
  }

  return isPost ? t.LOCK_FORUM_POST : t.LOCK_THREAD;
};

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
    <Menu
      navId="thread-menu"
      aria-label={intl.string(t.THREAD_ACTIONS_MENU_LABEL)}
      onClose={onClose}
      onSelect={onClose}
    >
      <MenuGroup>
        {!member && (
          <MenuItem
            id="join"
            label={intl.string(isPost ? t.JOIN_FORUM_POST : t.JOIN_THREAD)}
            action={() => void joinThread(id)}
          />
        )}
      </MenuGroup>

      <MenuGroup>
        <MenuItem
          id="mark-read"
          label={intl.string(t.MARK_AS_READ)}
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
        <MenuItem id="favorite" label={intl.string(t.FAVORITES_GUILD_ADD_TO_FAVORITES)} iconLeft={StarIcon} />
      </MenuGroup>

      <MenuGroup>
        {metadata?.archived
          ? canReopen && (
              <MenuItem
                id="reopen"
                label={intl.string(isPost ? t.UNARCHIVE_FORUM_POST : t.UNARCHIVE_THREAD)}
                action={() => void reopenThread(id)}
              />
            )
          : canClose && (
              <MenuItem
                id="close"
                label={intl.string(isPost ? t.ARCHIVE_FORUM_POST : t.ARCHIVE_THREAD)}
                action={() => void client.threads.setArchived(id, true)}
              />
            )}

        {isModerator && (
          <MenuItem
            id="lock"
            label={intl.string(getLockLabel(isLocked, isPost))}
            action={() => void client.threads.setLocked(id, !isLocked)}
          />
        )}

        {canEdit && <MenuItem id="edit" label={intl.string(isPost ? t.EDIT_FORUM_POST : t.EDIT_THREAD)} />}
        {renderCopyItem(intl.string(t.COPY_LINK), getChannelLink(guildId, id))}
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
            label={intl.string(isPost ? t.DELETE_FORUM_POST : t.DELETE_THREAD)}
            color="danger"
            action={() => void channelModals.deleteChannel.open({ channel: thread })}
          />
        )}
      </MenuGroup>

      <MenuGroup>
        {member && (
          <MenuItem
            id="leave"
            label={intl.string(isPost ? t.LEAVE_FORUM_POST : t.LEAVE_THREAD)}
            action={() => void client.threads.leave(id)}
          />
        )}
      </MenuGroup>

      <MenuGroup>{isDeveloper && renderCopyItem(intl.string(t.COPY_ID_THREAD), id)}</MenuGroup>
    </Menu>
  );
};
