import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, Clickable, GuildIcon, HeaderBar, Tooltip } from 'discord-mana';
import { useLocation } from 'wouter';
import { useCurrentRoute } from '@/shared/hooks/useCurrentRoute';
import { useGuild } from '@/shared/hooks/useEntities';
import { getChannelPath } from '@/shared/lib/routes';
import styles from './FavoriteServer.module.css';

/** The server of a channel that's open on the Favorites page. Clicking it opens the channel there. */
export const FavoriteServer = ({ channel }: { channel: Channel }) => {
  const { isFavorites } = useCurrentRoute();
  const guild = useGuild(channel.guild_id);
  const [, navigate] = useLocation();

  return (
    isFavorites &&
    guild && (
      <Tooltip text={guild.name} position="bottom">
        <Clickable className={styles.server} onClick={() => navigate(getChannelPath(guild.id, channel.id))}>
          <GuildIcon guild={guild} size={GuildIcon.Sizes.SMALLER} active className={styles.icon} />
          <HeaderBar.Caret direction="right" />
        </Clickable>
      </Tooltip>
    )
  );
};

/** From the Favorites page to where the channel or DM belongs. */
export const JumpButton = ({ channel }: { channel: Channel }) => {
  const { isFavorites } = useCurrentRoute();
  const [, navigate] = useLocation();

  return (
    isFavorites && (
      <Button
        className={styles.jump}
        variant="secondary"
        size="sm"
        text={intl.string(t.JUMP)}
        onClick={() => navigate(getChannelPath(channel.guild_id, channel.id))}
      />
    )
  );
};
