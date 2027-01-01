import { intl, t, type PlainMessage } from '@discord/i18n';
import clsx from 'clsx';
import { GuildTagChip, Text, type GuildTagChipProps } from 'discord-mana';
import type { ReactNode } from 'react';
import hongoAvatar from '@/features/guilds/assets/people/hongo.png';
import lilyAvatar from '@/features/guilds/assets/people/lily.png';
import rokaAvatar from '@/features/guilds/assets/people/roka.png';
import sharonAvatar from '@/features/guilds/assets/people/sharon.png';
import styles from './TagPreview.module.css';

const roka = { name: 'Roka', color: 'var(--brand-400)', avatar: rokaAvatar };
const hongo = { name: 'hongo', color: 'var(--green-230)', avatar: hongoAvatar };
const lily = { name: 'Lily', color: 'hsl(22 calc(var(--saturation-factor, 1) * 81%) 71%)', avatar: lilyAvatar };
const sharon = { name: 'sharon', color: 'var(--brand-400)', avatar: sharonAvatar };

const MESSAGES = [
  { author: roka, content: t.GUILD_SETTINGS_TAGS_PREVIEW_MESSAGE_1 },
  { author: hongo, content: t.GUILD_SETTINGS_TAGS_PREVIEW_MESSAGE_2 },
  { author: lily, content: t.GUILD_SETTINGS_TAGS_PREVIEW_MESSAGE_3, showsTag: true },
  { author: sharon, content: t.GUILD_SETTINGS_TAGS_PREVIEW_MESSAGE_4 },
  { author: lily, content: t.GUILD_SETTINGS_TAGS_PREVIEW_MESSAGE_5 },
];

interface TagPreviewMessageProps {
  avatar: ReactNode;
  name: string;

  /** Of the name. */
  color?: string;

  /** Next to the name. */
  decoration?: ReactNode;

  content: PlainMessage;
  className?: string;
}

/** A message that isn't real, to show how a tag looks next to a name. */
export const TagPreviewMessage = ({ avatar, name, color, decoration, content, className }: TagPreviewMessageProps) => (
  <div className={clsx(styles.message, className)}>
    {avatar}

    <div>
      <div className={styles.author}>
        <Text variant="body-md/semibold" style={{ color }}>
          {name}
        </Text>

        {decoration}
      </div>

      <Text variant="body-md/medium">{intl.string(content)}</Text>
    </div>
  </div>
);

interface TagPreviewProps {
  guildId: string;
  tag: Pick<GuildTagChipProps, 'guildTag' | 'guildBadge' | 'badgeSize' | 'badgeClassName'>;
}

/** A conversation where someone shows off the tag. */
export const TagPreview = ({ guildId, tag }: TagPreviewProps) => (
  <div className={styles.chat} aria-hidden>
    {MESSAGES.map(({ author, content, showsTag }, index) => (
      <TagPreviewMessage
        key={index}
        className={showsTag ? undefined : styles.faded}
        avatar={<img className={styles.avatar} src={author.avatar} alt="" />}
        name={author.name}
        color={author.color}
        decoration={showsTag && <GuildTagChip guildId={guildId} {...tag} badgeClassName={styles.badge} />}
        content={content}
      />
    ))}
  </div>
);
