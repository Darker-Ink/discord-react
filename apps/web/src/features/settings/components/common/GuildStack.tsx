import type { Guild } from '@discord/core';
import { ServerPicture } from './ServerPicture';
import { StackedIcons } from './StackedIcons';

const SIZE = 48;

/** The first two servers, at the end of a row. */
export const GuildStack = ({ guilds: [front, back] }: { guilds: Guild[] }) => (
  <StackedIcons
    shape="squircle"
    front={<ServerPicture server={front} size={SIZE} />}
    back={back && <ServerPicture server={back} size={SIZE} />}
  />
);
