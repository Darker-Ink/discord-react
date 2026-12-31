import type { Channel } from '@discord-react/core';
import { HeaderBar } from 'discord-mana';
import { ChannelTypeIcon } from './ChannelTypeIcon';

export const GuildChannelTitle = ({ channel }: { channel: Channel }) => (
  <>
    <ChannelTypeIcon channel={channel} />
    <HeaderBar.Title>{channel.name}</HeaderBar.Title>
  </>
);
