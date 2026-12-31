import { createElement } from 'react';
import type { IconProps } from 'discord-mana';
import type { ChannelSummary } from '@/shared/lib/channels';
import { getChannelIcon } from './channelIcons';

export interface ChannelIconProps extends IconProps<'color'> {
  channel: ChannelSummary;

  /** This channel gets the rules icon. */
  rulesChannelId?: string | null;
}

/** A channel's icon for its type, and whether it's private or age-restricted. */
export const ChannelIcon = ({ channel, rulesChannelId, color = 'currentColor', ...props }: ChannelIconProps) =>
  createElement(getChannelIcon(channel, rulesChannelId), { color, ...props });
