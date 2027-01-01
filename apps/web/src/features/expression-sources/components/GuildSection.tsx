import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import type { ReactNode } from 'react';
import type { ExpressionKind } from '@/features/expression-sources/lib/types';
import styles from './GuildSection.module.css';
import { SourceGuild, type SourceGuildProps } from './SourceGuild';

const TITLES = {
  emoji: {
    joined: t.EMOJI_POPOUT_JOINED_GUILD_EMOJI_DESCRIPTION,
    notJoined: t.EMOJI_POPOUT_UNJOINED_GUILD_EMOJI_DESCRIPTION,
  },
  sticker: {
    joined: t.STICKER_POPOUT_JOINED_GUILD_EMOJI_DESCRIPTION,
    notJoined: t.STICKER_POPOUT_UNJOINED_GUILD_EMOJI_DESCRIPTION,
  },
};

interface GuildSectionProps extends SourceGuildProps {
  kind: ExpressionKind;

  /** What else is in the server. */
  children?: ReactNode;
}

/** "This emoji is from" and the server. */
export const GuildSection = ({ kind, children, ...props }: GuildSectionProps) => {
  const { joined, notJoined } = TITLES[kind];

  return (
    <div className={styles.section}>
      <Text
        variant={kind === 'emoji' ? 'body-sm/medium' : 'body-sm/normal'}
        color="text-subtle"
        className={styles.title}
      >
        {intl.string(props.isJoined ? joined : notJoined)}
      </Text>

      <SourceGuild {...props} />
      {children}
    </div>
  );
};
