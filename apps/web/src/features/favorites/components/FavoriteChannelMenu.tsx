import { getInheritedNotificationLevel, getOverride, isVocal, type Channel, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Menu, MenuGroup, MenuItem } from 'discord-mana';
import { useIsUnread } from '@/features/channel-list/hooks/useIsUnread';
import { useHiddenNames } from '@/features/channel-list/lib/hiddenNames';
import { renderHideNamesItem } from '@/features/channel-list/lib/renderHideNamesItem';
import { useFavoriteItems } from '@/features/favorites/hooks/useFavoriteItems';
import { usePlaceItems } from '@/features/favorites/hooks/usePlaceItems';
import { openVoiceChat } from '@/features/voice';
import { useDeveloperMode } from '@/shared/hooks/useDeveloperMode';
import { useGuildSettings } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { renderChannelNotificationItems } from '@/shared/lib/renderChannelNotificationItems';
import { renderCopyItem } from '@/shared/lib/renderCopyItem';
import { getChannelLink } from '@/shared/lib/routes';

interface FavoriteChannelMenuProps {
  channel: Channel;
  guild: Guild;
  onClose: () => void;
}

/** What the user can do with a server's channel on the Favorites page. The channel itself is changed in its server. */
export const FavoriteChannelMenu = ({ channel, guild, onClose }: FavoriteChannelMenuProps) => {
  const settings = useGuildSettings(guild.id);
  const isUnread = useIsUnread(channel);
  const isDeveloper = useDeveloperMode();
  const hasHiddenNames = useHiddenNames()[channel.id] ?? false;
  const place = usePlaceItems(channel);
  const favorite = useFavoriteItems(channel);

  const notificationItems = renderChannelNotificationItems(
    channel,
    getOverride(settings, channel.id),
    getInheritedNotificationLevel(channel, settings, guild),
  );

  return (
    <Menu
      navId="favorite-channel-menu"
      aria-label={intl.string(t.CHANNEL_ACTIONS_MENU_LABEL)}
      onClose={onClose}
      onSelect={onClose}
    >
      <MenuGroup>
        <MenuItem
          id="mark-read"
          label={intl.string(t.MARK_AS_READ)}
          disabled={!isUnread}
          action={() => void client.readStates.markRead(channel.id)}
        />
      </MenuGroup>

      <MenuGroup>
        {place.goToServer}
        {place.move}
        {place.nickname}
      </MenuGroup>

      <MenuGroup>{renderCopyItem(intl.string(t.COPY_LINK), getChannelLink(guild.id, channel.id))}</MenuGroup>

      <MenuGroup>
        {isVocal(channel) && (
          <MenuItem id="open-chat" label={intl.string(t.OPEN_CHAT)} action={() => openVoiceChat(channel)} />
        )}

        {isVocal(channel) && renderHideNamesItem(channel.id, hasHiddenNames)}
      </MenuGroup>

      {/* Voice channels don't have messages that make a sound. */}
      <MenuGroup>{isVocal(channel) ? notificationItems[0] : notificationItems}</MenuGroup>
      <MenuGroup>{favorite.remove}</MenuGroup>
      <MenuGroup>{isDeveloper && renderCopyItem(intl.string(t.COPY_ID_CHANNEL), channel.id)}</MenuGroup>
    </Menu>
  );
};
