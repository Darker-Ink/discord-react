import {
  ChannelType,
  getInheritedNotificationLevel,
  NotificationLevel,
  Permissions,
  ThreadMemberFlags,
  type Channel,
} from '@discord/core';
import { intl, t } from '@discord/i18n';
import { MenuCheckboxItem, MenuItem, MenuRadioItem } from 'discord-mana';
import { openChannelSettings } from '@/features/channel-settings';
import { channelModals } from '@/features/channels/modals';
import { joinThread, reopenThread } from '@/features/threads/lib/threadActions';
import { useCanSend } from '@/shared/hooks/useCanSend';
import { useDeveloperMode } from '@/shared/hooks/useDeveloperMode';
import { useCurrentUser, useGuild, useGuildSettings } from '@/shared/hooks/useEntities';
import { useIsPost } from '@/shared/hooks/useIsPost';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { client } from '@/shared/lib/client';
import { renderCopyItem } from '@/shared/lib/renderCopyItem';
import { renderMuteItem } from '@/shared/lib/renderMuteItem';
import { getChannelLink } from '@/shared/lib/routes';

import { usePostItems } from './usePostItems';

const { AllMessages, OnlyMentions, Nothing } = ThreadMemberFlags;

const FLAGS = [
  { level: NotificationLevel.AllMessages, flag: AllMessages, label: t.FORM_LABEL_ALL_MESSAGES },
  { level: NotificationLevel.OnlyMentions, flag: OnlyMentions, label: t.FORM_LABEL_ONLY_MENTIONS },
  { level: NotificationLevel.Nothing, flag: Nothing, label: t.FORM_LABEL_NOTHING },
];

const THREAD_LABELS = {
  join: t.JOIN_THREAD,
  leave: t.LEAVE_THREAD,
  open: t.UNARCHIVE_THREAD,
  close: t.ARCHIVE_THREAD,
  lock: t.LOCK_THREAD,
  unlock: t.UNLOCK_THREAD,
  edit: t.EDIT_THREAD,
};

const POST_LABELS: typeof THREAD_LABELS = {
  join: t.JOIN_FORUM_POST,
  leave: t.LEAVE_FORUM_POST,
  open: t.UNARCHIVE_FORUM_POST,
  close: t.ARCHIVE_FORUM_POST,
  lock: t.LOCK_FORUM_POST,
  unlock: t.UNLOCK_FORUM_POST,
  edit: t.EDIT_FORUM_POST,
};

/** What makes a sound in a thread, as one of its flags. People who aren't in it hear nothing. */
export const useThreadNotificationFlag = (thread: Channel) => {
  const guild = useGuild(thread.guild_id);
  const settings = useGuildSettings(thread.guild_id);
  const { member } = thread;

  if (!member) {
    return Nothing;
  }

  const inherited = guild ? getInheritedNotificationLevel(thread, settings, guild) : NotificationLevel.AllMessages;
  const chosen = FLAGS.find(({ flag }) => (member.flags ?? 0) & flag) ?? FLAGS.find(({ level }) => level === inherited);

  return chosen?.flag ?? AllMessages;
};

/** Everything that menus have for threads. An item is missing when the user can't do that. */
export const useThreadItems = (thread: Channel) => {
  const { id, type, member, owner_id: ownerId, guild_id: guildId = '', thread_metadata: metadata } = thread;
  const { can } = usePermissions(id);
  const isPost = useIsPost(thread);
  const postItems = usePostItems(thread);
  const labels = isPost ? POST_LABELS : THREAD_LABELS;
  const isOwner = useCurrentUser()?.id === ownerId;
  const isDeveloper = useDeveloperMode();
  const canSend = useCanSend(thread);
  const notificationFlag = useThreadNotificationFlag(thread);

  const isModerator = can(Permissions.ManageThreads);
  const isLocked = metadata?.locked ?? false;
  const isInvitable = metadata?.invitable !== false;
  const canEdit = isModerator || isOwner;
  const canClose = isModerator || (isOwner && !isLocked);
  const canReopen = isModerator || (canSend && !isLocked);

  const notificationOptions = FLAGS.map(({ flag, label }) => (
    <MenuRadioItem
      key={flag}
      id={`notifications-${flag}`}
      group="thread-notifications"
      label={intl.format(label, {})}
      checked={flag === notificationFlag}
      action={() => void client.threads.setNotificationFlag(id, flag)}
    />
  ));

  return {
    ...postItems,
    notificationOptions,

    join: !member && <MenuItem id="join" label={intl.string(labels.join)} action={() => void joinThread(id)} />,

    leave: member && (
      <MenuItem id="leave" label={intl.string(labels.leave)} action={() => void client.threads.leave(id)} />
    ),

    mute:
      member &&
      renderMuteItem({
        target: isPost ? 'post' : 'thread',
        settings: { muted: false, ...member },
        onChange: (muted, duration) => void client.threads.setMuted(id, muted, duration),
      }),

    notifications: member && (
      <MenuItem id="notifications" label={intl.string(t.NOTIFICATION_SETTINGS)}>
        {notificationOptions}
      </MenuItem>
    ),

    invitable: isModerator && type === ChannelType.PrivateThread && (
      <MenuCheckboxItem
        id="invitable"
        label={intl.string(t.THREAD_INVITABLE_TOGGLE_LABEL)}
        checked={isInvitable}
        action={() => void client.threads.setInvitable(id, !isInvitable)}
      />
    ),

    archive: metadata?.archived
      ? canReopen && <MenuItem id="reopen" label={intl.string(labels.open)} action={() => void reopenThread(id)} />
      : canClose && (
          <MenuItem
            id="close"
            label={intl.string(labels.close)}
            action={() => void client.threads.setArchived(id, true)}
          />
        ),

    lock: isModerator && (
      <MenuItem
        id="lock"
        label={intl.string(isLocked ? labels.unlock : labels.lock)}
        action={() => void client.threads.setLocked(id, !isLocked)}
      />
    ),

    edit: canEdit && <MenuItem id="edit" label={intl.string(labels.edit)} action={() => openChannelSettings(id)} />,
    copyLink: renderCopyItem(intl.string(t.COPY_LINK), getChannelLink(guildId, id)),

    remove: isPost
      ? postItems.remove
      : isModerator && (
          <MenuItem
            id="delete"
            label={intl.string(t.DELETE_THREAD)}
            color="danger"
            action={() => void channelModals.deleteChannel.open({ channel: thread })}
          />
        ),

    copyId: isDeveloper && renderCopyItem(intl.string(t.COPY_ID_THREAD), id),
  };
};
