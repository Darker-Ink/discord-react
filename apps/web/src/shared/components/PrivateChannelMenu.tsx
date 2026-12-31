import { ChannelType, DIRECT_MESSAGES, getOverride, needsRead, type Channel } from '@discord-react/core';
import { Menu, MenuGroup, MenuItem, PinIcon, StarIcon } from 'discord-mana';
import { useChannelName } from '@/shared/hooks/useChannelName';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useClosePrivateChannel } from '@/shared/hooks/useClosePrivateChannel';
import { useDeveloperMode } from '@/shared/hooks/useDeveloperMode';
import { useChannel, useGuildSettings } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { renderCopyItem } from '@/shared/lib/renderCopyItem';
import { renderMuteItem } from '@/shared/lib/renderMuteItem';
import { renderRelationshipItems } from '@/shared/lib/renderRelationshipItems';

interface OpenMenuProps {
  channel: Channel;
  onClose: () => void;
}

const OpenMenu = ({ channel, onClose }: OpenMenuProps) => {
  const { id, type, recipient_ids: recipientIds = [] } = channel;
  const userId = type === ChannelType.DM ? recipientIds[0] : undefined;

  const settings = useGuildSettings(DIRECT_MESSAGES);
  const readState = useClientStore('readStates', ({ readStates }) => readStates[id]);
  const relationship = useClientStore('relationships', ({ relationships }) => relationships[userId ?? '']);
  const guilds = useClientStore('guilds', (state) => state.guilds);
  const name = useChannelName(channel);
  const close = useClosePrivateChannel(channel);
  const isDeveloper = useDeveloperMode();

  const relationshipItems = userId ? renderRelationshipItems(userId, relationship) : null;

  const muteItem = renderMuteItem({
    name: userId ? <strong>@{name}</strong> : 'Conversation',
    settings: getOverride(settings, id),
    onChange: (muted, duration) => void client.guilds.setChannelMuted(DIRECT_MESSAGES, id, muted, duration),
  });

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
        <MenuItem id="pin" label="Pin" iconLeft={PinIcon} />
        <MenuItem id="favorite" label="Add to Favorites" iconLeft={StarIcon} />
      </MenuGroup>

      {userId ? (
        <MenuGroup>
          <MenuItem id="profile" label="Profile" />
          <MenuItem id="call" label="Start a Call" />
          <MenuItem id="note" label="Add Note" subtext="Only visible to you" />
          {relationshipItems?.nickname}
          <MenuItem id="close" label="Close DM" action={close} />
        </MenuGroup>
      ) : (
        <MenuGroup>
          <MenuItem id="invites" label="Invites" />
          <MenuItem id="edit" label="Edit Group" />
        </MenuGroup>
      )}

      {userId && (
        <MenuGroup>
          <MenuItem id="apps" label="Apps">
            <MenuItem id="no-apps" label="Not available yet" disabled />
          </MenuItem>

          <MenuItem id="invite" label="Invite to Server">
            {Object.values(guilds).map((guild) => (
              <MenuItem key={guild.id} id={`invite-${guild.id}`} label={guild.name} />
            ))}
          </MenuItem>

          {relationshipItems?.actions}
        </MenuGroup>
      )}

      <MenuGroup>{muteItem}</MenuGroup>
      <MenuGroup>{!userId && <MenuItem id="leave" label="Leave Group" color="danger" action={close} />}</MenuGroup>

      <MenuGroup>
        {isDeveloper && userId && renderCopyItem('Copy User ID', userId)}
        {isDeveloper && renderCopyItem('Copy Channel ID', id)}
      </MenuGroup>
    </Menu>
  );
};

interface PrivateChannelMenuProps {
  channelId: string;
  onClose: () => void;
}

/** What the user can do with a DM or group DM. Items without an action don't do anything yet. */
export const PrivateChannelMenu = ({ channelId, onClose }: PrivateChannelMenuProps) => {
  const channel = useChannel(channelId);

  return channel ? <OpenMenu channel={channel} onClose={onClose} /> : null;
};
