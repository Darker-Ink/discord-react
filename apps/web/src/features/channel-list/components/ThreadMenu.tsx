import {
  getInheritedNotificationLevel,
  NotificationLevel,
  Permissions,
  ThreadMemberFlags,
  type Channel,
} from '@discord-react/core';
import { Menu, MenuGroup, MenuItem, StarIcon } from 'discord-mana';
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
  const { id, member, owner_id: ownerId, guild_id: guildId = '' } = thread;
  const { can } = usePermissions(id);
  const isOwner = useCurrentUser()?.id === ownerId;
  const guild = useGuild(guildId);
  const settings = useGuildSettings(guildId);
  const unreadIds = useUnreadIdsInside(guildId, id);
  const isDeveloper = useDeveloperMode();

  const isModerator = can(Permissions.ManageThreads);
  const canEdit = isModerator || isOwner;
  const inheritedLevel = guild ? getInheritedNotificationLevel(thread, settings, guild) : NotificationLevel.AllMessages;
  const flags = member?.flags ?? 0;

  return (
    <Menu navId="thread-menu" aria-label="Thread actions" onClose={onClose} onSelect={onClose}>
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
        {canEdit && <MenuItem id="close" label="Close Thread" />}
        {isModerator && <MenuItem id="lock" label="Lock Thread" />}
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

      <MenuGroup>{isModerator && <MenuItem id="delete" label="Delete Thread" color="danger" />}</MenuGroup>

      <MenuGroup>
        {member && <MenuItem id="leave" label="Leave Thread" action={() => void client.threads.leave(id)} />}
      </MenuGroup>

      <MenuGroup>{isDeveloper && renderCopyItem('Copy Thread ID', id)}</MenuGroup>
    </Menu>
  );
};
