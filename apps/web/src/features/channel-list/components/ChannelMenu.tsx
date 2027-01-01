import {
  ChannelType,
  getInheritedNotificationLevel,
  getOverride,
  isVocal,
  Permissions,
  type Channel,
  type Guild,
} from '@discord-react/core';
import { Menu, MenuCheckboxItem, MenuGroup, MenuItem, StarIcon } from 'discord-mana';
import { moveChannel, openCreateChannel, openDeleteChannel, openDuplicateChannel } from '@/features/channels';
import { openInvite } from '@/features/invites';
import { useDeveloperMode } from '@/shared/hooks/useDeveloperMode';
import { useGuildSettings } from '@/shared/hooks/useEntities';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { client } from '@/shared/lib/client';
import { notBuiltYet } from '@/shared/lib/notBuiltYet';
import { renderChannelNotificationItems } from '@/shared/lib/renderChannelNotificationItems';
import { renderCopyItem } from '@/shared/lib/renderCopyItem';
import { getChannelLink } from '@/shared/lib/routes';
import { useChannelSiblings } from '@/features/channel-list/hooks/useChannelSiblings';
import { useUnreadIdsInside } from '@/features/channel-list/hooks/useUnreadIdsInside';

interface ChannelMenuProps {
  channel: Channel;
  guild: Guild;
  onClose: () => void;
}

/** What the user can do with a channel. Items without an action don't do anything yet. */
export const ChannelMenu = ({ channel, guild, onClose }: ChannelMenuProps) => {
  const { can } = usePermissions(channel.id);
  const settings = useGuildSettings(guild.id);
  const unreadIds = useUnreadIdsInside(guild.id, channel.id);
  const isDeveloper = useDeveloperMode();
  const { categories, hasSiblings, isFirst, isLast } = useChannelSiblings(channel, guild.id);
  const place = channel.parent_id ? 'in Category' : 'in List';

  const isVoice = isVocal(channel);
  const canManage = can(Permissions.ManageChannels);
  const canCreateSame = isVoice || channel.type === ChannelType.GuildText;

  const notificationItems = renderChannelNotificationItems(
    channel,
    getOverride(settings, channel.id),
    getInheritedNotificationLevel(channel, settings, guild),
  );

  return (
    <Menu navId="channel-menu" aria-label="Channel actions" onClose={onClose} onSelect={onClose}>
      <MenuGroup>
        <MenuItem
          id="mark-read"
          label="Mark As Read"
          disabled={unreadIds.length === 0}
          action={() => void client.readStates.markRead(channel.id)}
        />
      </MenuGroup>

      <MenuGroup>
        <MenuItem id="favorite" label="Add to Favorites" iconLeft={StarIcon} />
      </MenuGroup>

      <MenuGroup>
        <MenuItem
          id="invite"
          label={isVoice ? 'Invite to Voice' : 'Invite to Channel'}
          action={() => openInvite(guild.id, channel.id)}
        />

        <MenuItem id="pin" label="Pin Channel to Top" />
        {renderCopyItem('Copy Link', getChannelLink(guild.id, channel.id))}
      </MenuGroup>

      <MenuGroup>
        {isVoice && <MenuItem id="open-chat" label="Open Chat" />}
        {isVoice && <MenuCheckboxItem id="hide-names" label="Hide Names" checked={false} action={notBuiltYet} />}
      </MenuGroup>

      {/* Voice channels don't have messages that make a sound. */}
      <MenuGroup>{isVoice ? notificationItems[0] : notificationItems}</MenuGroup>

      <MenuGroup>
        {canManage && (
          <MenuItem id="move" label="Move to...">
            <MenuGroup>
              {categories.length > 0 && (
                <MenuItem id="move-category" label="Category">
                  <MenuGroup>
                    <MenuItem
                      id="move-uncategorized"
                      label="Uncategorized"
                      disabled={!channel.parent_id}
                      action={() => moveChannel(channel, 'last', null)}
                    />
                  </MenuGroup>

                  <MenuGroup>
                    {categories.map(({ id, name }) => (
                      <MenuItem
                        key={id}
                        id={`move-${id}`}
                        label={name ?? ''}
                        disabled={id === channel.parent_id}
                        action={() => moveChannel(channel, 'last', id)}
                      />
                    ))}
                  </MenuGroup>
                </MenuItem>
              )}
            </MenuGroup>

            <MenuGroup>
              {hasSiblings && (
                <MenuItem
                  id="move-first"
                  label={`First ${place}`}
                  disabled={isFirst}
                  action={() => moveChannel(channel, 'first')}
                />
              )}

              {hasSiblings && (
                <MenuItem
                  id="move-last"
                  label={`Last ${place}`}
                  disabled={isLast}
                  action={() => moveChannel(channel, 'last')}
                />
              )}
            </MenuGroup>
          </MenuItem>
        )}
      </MenuGroup>

      <MenuGroup>
        {canManage && <MenuItem id="edit" label="Edit Channel" />}

        {canManage && (
          <MenuItem id="duplicate" label="Duplicate Channel" action={() => openDuplicateChannel(channel)} />
        )}

        {canManage && canCreateSame && (
          <MenuItem
            id="create"
            label={isVoice ? 'Create Voice Channel' : 'Create Text Channel'}
            action={() =>
              openCreateChannel(guild.id, {
                type: isVoice ? ChannelType.GuildVoice : ChannelType.GuildText,
                categoryId: channel.parent_id,
              })
            }
          />
        )}

        {canManage && (
          <MenuItem id="delete" label="Delete Channel" color="danger" action={() => openDeleteChannel(channel)} />
        )}
      </MenuGroup>

      <MenuGroup>{isDeveloper && renderCopyItem('Copy Channel ID', channel.id)}</MenuGroup>
    </Menu>
  );
};
