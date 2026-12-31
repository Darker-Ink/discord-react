import { ChannelType, DIRECT_MESSAGES, getOverride, needsRead, type Channel } from '@discord-react/core';
import { Menu, MenuGroup, MenuItem } from 'discord-mana';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useClosePrivateChannel } from '@/shared/hooks/useClosePrivateChannel';
import { useChannel, useGuildSettings } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { renderCopyItem } from '@/shared/lib/renderCopyItem';
import { renderMuteItem } from '@/shared/lib/renderMuteItem';

interface OpenMenuProps {
  channel: Channel;
  onClose: () => void;
}

const OpenMenu = ({ channel, onClose }: OpenMenuProps) => {
  const { id, type, recipient_ids: recipientIds = [] } = channel;
  const settings = useGuildSettings(DIRECT_MESSAGES);
  const readState = useClientStore('readStates', ({ readStates }) => readStates[id]);
  const close = useClosePrivateChannel(channel);

  const isGroup = type === ChannelType.GroupDM;

  return (
    <Menu navId="private-channel-menu" aria-label="Conversation actions" onClose={onClose} onSelect={onClose}>
      <MenuGroup>
        <MenuItem
          id="mark-read"
          label="Mark As Read"
          disabled={!needsRead(channel, readState, undefined)}
          action={() => void client.channels.markRead(id)}
        />
      </MenuGroup>

      <MenuGroup>
        {renderMuteItem({
          name: 'Conversation',
          settings: getOverride(settings, id),
          onChange: (muted, duration) => void client.guilds.setChannelMuted(DIRECT_MESSAGES, id, muted, duration),
        })}
      </MenuGroup>

      <MenuGroup>
        <MenuItem
          id="close"
          label={isGroup ? 'Leave Group' : 'Close DM'}
          color={isGroup ? 'danger' : 'default'}
          action={close}
        />
      </MenuGroup>

      <MenuGroup>
        {!isGroup && recipientIds[0] && renderCopyItem('Copy User ID', recipientIds[0])}
        {renderCopyItem('Copy Channel ID', id)}
      </MenuGroup>
    </Menu>
  );
};

interface PrivateChannelMenuProps {
  channelId: string;
  onClose: () => void;
}

/** What the user can do with a DM or group DM. */
export const PrivateChannelMenu = ({ channelId, onClose }: PrivateChannelMenuProps) => {
  const channel = useChannel(channelId);

  return channel ? <OpenMenu channel={channel} onClose={onClose} /> : null;
};
