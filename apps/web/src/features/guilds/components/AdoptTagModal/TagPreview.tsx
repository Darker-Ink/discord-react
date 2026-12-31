import clsx from 'clsx';
import { Avatar, GuildTagChip, Text, getDefaultAvatarURL } from 'discord-mana';
import { getDisplayName, type Person } from '@/shared/lib/userNames';
import type { ServerTag } from './AdoptTagModal';
import styles from './TagPreview.module.css';

const PEOPLE = {
  roka: { name: 'Roka', color: 'var(--brand-400)', avatar: 'https://cdn.discordapp.com/embed/avatars/0.png' },
  hongo: { name: 'hongo', color: 'var(--green-230)', avatar: 'https://cdn.discordapp.com/embed/avatars/2.png' },
};

interface TagPreviewProps {
  guildId: string;
  tag: ServerTag;
  user: Person;
}

/** A conversation where the user shows off the tag. */
export const TagPreview = ({ guildId, tag, user }: TagPreviewProps) => {
  const { roka, hongo } = PEOPLE;
  const me = { name: getDisplayName(user), color: 'var(--orange-330)', avatar: getDefaultAvatarURL(user, 40) };

  const messages = [
    { author: roka, content: 'anyone down for aram' },
    { author: hongo, content: 'count me in' },
    { author: me, content: 'check out my tag!', isHighlighted: true },
    { author: roka, content: 'woah how did you get that' },
    { author: me, content: 'anyone here can get it!' },
  ];

  return (
    <div className={styles.chat} aria-hidden>
      {messages.map(({ author, content, isHighlighted }) => (
        <div key={content} className={clsx(styles.message, isHighlighted && styles.highlighted)}>
          <Avatar src={author.avatar} size="SIZE_40" aria-label={author.name} />

          <div>
            <div className={styles.author}>
              <Text variant="body-md/semibold" color="currentColor" style={{ color: author.color }}>
                {author.name}
              </Text>

              {isHighlighted && <GuildTagChip guildId={guildId} guildTag={tag.tag} guildBadge={tag.badge} />}
            </div>

            <Text variant="body-md/medium">{content}</Text>
          </div>
        </div>
      ))}
    </div>
  );
};
