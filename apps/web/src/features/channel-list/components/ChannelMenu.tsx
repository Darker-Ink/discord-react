import {
  ChannelType,
  getInheritedNotificationLevel,
  getOverride,
  isFavorited,
  isVocal,
  Permissions,
  STAGE_MODERATOR_PERMISSIONS,
  type Channel,
  type Guild,
} from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Menu, MenuCheckboxItem, MenuGroup, MenuItem } from 'discord-mana';
import { openChannelSettings } from '@/features/channel-settings';
import { moveChannel, openCreateChannel, openDeleteChannel, openDuplicateChannel } from '@/features/channels';
import { useFavoriteItems } from '@/features/favorites/hooks/useFavoriteItems';
import { openInvite } from '@/features/invites';
import { renderEndStageItem } from '@/features/stages';
import { openVoiceChat } from '@/features/voice';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useDeveloperMode } from '@/shared/hooks/useDeveloperMode';
import { useGuildSettings } from '@/shared/hooks/useEntities';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { client } from '@/shared/lib/client';
import { renderChannelNotificationItems } from '@/shared/lib/renderChannelNotificationItems';
import { renderCopyItem } from '@/shared/lib/renderCopyItem';
import { getChannelLink } from '@/shared/lib/routes';
import { useChannelSiblings } from '@/features/channel-list/hooks/useChannelSiblings';
import { useIsUnread } from '@/features/channel-list/hooks/useIsUnread';
import { setNamesHidden, useHiddenNames } from '@/features/channel-list/lib/hiddenNames';
import { renderStatusItem } from '@/features/channel-list/lib/renderStatusItem';

interface ChannelMenuProps {
  channel: Channel;
  guild: Guild;
  onClose: () => void;
}

/** What the user can do with a channel. Items without an action don't do anything yet. */
export const ChannelMenu = ({ channel, guild, onClose }: ChannelMenuProps) => {
  const { can } = usePermissions(channel.id);
  const settings = useGuildSettings(guild.id);
  const isUnread = useIsUnread(channel);
  const isDeveloper = useDeveloperMode();
  const { categories, hasSiblings, isFirst, isLast } = useChannelSiblings(channel, guild.id);

  const favorite = useFavoriteItems(channel);
  const isPinned = isFavorited(channel.id, settings);
  const hasHiddenNames = useHiddenNames()[channel.id] ?? false;
  const status = useClientStore('voiceChannels', ({ info }) => info[guild.id]?.[channel.id]?.status) ?? undefined;
  const isConnected = useClientStore('ownVoice', ({ channelId }) => channelId === channel.id);

  // An event has its own way to end it.
  const hasStage = useClientStore('stageInstances', ({ stageInstances: { [channel.id]: stage } }) => {
    return stage !== undefined && !stage.guild_scheduled_event_id;
  });

  const isVoice = isVocal(channel);
  const canEndStage = hasStage && can(STAGE_MODERATOR_PERMISSIONS);
  const canManage = can(Permissions.ManageChannels);
  const canCreateSame = isVoice || channel.type === ChannelType.GuildText;

  const notificationItems = renderChannelNotificationItems(
    channel,
    getOverride(settings, channel.id),
    getInheritedNotificationLevel(channel, settings, guild),
  );

  return (
    <Menu
      navId="channel-menu"
      aria-label={intl.string(t.CHANNEL_ACTIONS_MENU_LABEL)}
      onClose={onClose}
      onSelect={onClose}
    >
      <MenuGroup>{canEndStage && renderEndStageItem(channel)}</MenuGroup>

      <MenuGroup>
        <MenuItem
          id="mark-read"
          label={intl.string(t.MARK_AS_READ)}
          disabled={!isUnread}
          action={() => void client.readStates.markRead(channel.id)}
        />
      </MenuGroup>

      <MenuGroup>{favorite.add}</MenuGroup>

      <MenuGroup>
        <MenuItem
          id="invite"
          label={intl.string(channel.type === ChannelType.GuildVoice ? t.INVITE_TO_VOICE : t.INVITE_TO_CHANNEL)}
          action={() => openInvite(guild.id, channel.id)}
        />

        <MenuItem
          id="pin"
          label={intl.string(isPinned ? t.UNPIN_CHANNEL : t.PIN_CHANNEL_TO_TOP)}
          action={() => void client.guilds.setChannelPinned(guild.id, channel.id, !isPinned)}
        />

        {renderCopyItem(intl.string(t.COPY_LINK), getChannelLink(guild.id, channel.id))}
      </MenuGroup>

      <MenuGroup>
        {isVoice && <MenuItem id="open-chat" label={intl.string(t.OPEN_CHAT)} action={() => openVoiceChat(channel)} />}
        {renderStatusItem(channel, { status, isConnected, canManage })}

        {isVoice && (
          <MenuCheckboxItem
            id="hide-names"
            label={intl.string(t.VOICE_CHANNEL_HIDE_NAMES)}
            checked={hasHiddenNames}
            action={() => setNamesHidden(channel.id, !hasHiddenNames)}
          />
        )}
      </MenuGroup>

      {/* Voice channels don't have messages that make a sound. */}
      <MenuGroup>{isVoice ? notificationItems[0] : notificationItems}</MenuGroup>

      <MenuGroup>
        {canManage && (
          <MenuItem id="move" label={intl.string(t.MOVE_TO_MENU)}>
            <MenuGroup>
              {categories.length > 0 && (
                <MenuItem id="move-category" label={intl.string(t.MOVE_TO_CATEGORY)}>
                  <MenuGroup>
                    <MenuItem
                      id="move-uncategorized"
                      label={intl.string(t.UNCATEGORIZED)}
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
                  label={intl.string(channel.parent_id ? t.MOVE_TO_CATEGORY_FIRST : t.MOVE_TO_LIST_FIRST)}
                  disabled={isFirst}
                  action={() => moveChannel(channel, 'first')}
                />
              )}

              {hasSiblings && (
                <MenuItem
                  id="move-last"
                  label={intl.string(channel.parent_id ? t.MOVE_TO_CATEGORY_LAST : t.MOVE_TO_LIST_LAST)}
                  disabled={isLast}
                  action={() => moveChannel(channel, 'last')}
                />
              )}
            </MenuGroup>
          </MenuItem>
        )}
      </MenuGroup>

      <MenuGroup>
        {canManage && (
          <MenuItem id="edit" label={intl.string(t.EDIT_CHANNEL)} action={() => openChannelSettings(channel.id)} />
        )}

        {canManage && (
          <MenuItem id="duplicate" label={intl.string(t.CLONE_CHANNEL)} action={() => openDuplicateChannel(channel)} />
        )}

        {canManage && canCreateSame && (
          <MenuItem
            id="create"
            label={intl.string(isVoice ? t.CREATE_VOICE_CHANNEL : t.CREATE_TEXT_CHANNEL)}
            action={() =>
              openCreateChannel(guild.id, {
                type: isVoice ? ChannelType.GuildVoice : ChannelType.GuildText,
                categoryId: channel.parent_id,
              })
            }
          />
        )}

        {canManage && (
          <MenuItem
            id="delete"
            label={intl.string(t.DELETE_CHANNEL)}
            color="danger"
            action={() => void openDeleteChannel(channel)}
          />
        )}
      </MenuGroup>

      <MenuGroup>{favorite.remove}</MenuGroup>
      <MenuGroup>{isDeveloper && renderCopyItem(intl.string(t.COPY_ID_CHANNEL), channel.id)}</MenuGroup>
    </Menu>
  );
};
