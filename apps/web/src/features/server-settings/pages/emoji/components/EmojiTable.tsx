import { type Guild } from '@discord/core';
import { intl, t, type PlainMessage } from '@discord/i18n';
import { FieldSet, Heading, Text } from 'discord-mana';
import { useExpressionAccess } from '@/features/server-settings/hooks/useExpressionAccess';
import { EmojiRow } from './EmojiRow';
import styles from './EmojiTable.module.css';

const COLUMNS = [
  { label: t.GUILD_SETTINGS_EMOJI_IMAGE, className: styles.imageColumn },
  { label: t.GUILD_SETTINGS_EMOJI_NAME, className: styles.column },
  { label: t.UPLOADED_BY, className: styles.column },
];

interface EmojiTableProps {
  guildId: string;
  title: PlainMessage;
  emojis: Guild['emojis'];
  freeSlots: number;
  newIds: ReadonlySet<string>;
}

export const EmojiTable = ({ guildId, title, emojis, freeSlots, newIds }: EmojiTableProps) => {
  const { canManage } = useExpressionAccess(guildId);

  return (
    <FieldSet label={intl.string(title)} description={intl.format(t.EMOJI_SLOTS_AVAILABLE, { count: freeSlots })}>
      {emojis.length === 0 ? (
        <Heading variant="heading-lg/semibold" color="text-muted" className={styles.none}>
          {intl.string(t.NO_EMOJI_BODY)}
        </Heading>
      ) : (
        <div role="table" aria-label={intl.string(t.EMOJI)} className={styles.table}>
          <div role="rowgroup" className={styles.header}>
            {COLUMNS.map(({ label, className }) => (
              <div key={intl.string(label)} role="columnheader" className={className}>
                <Text variant="body-sm/semibold">{intl.string(label)}</Text>
              </div>
            ))}

            <div role="none" className={styles.toolsColumn} />
          </div>

          <div role="rowgroup" className={styles.rows}>
            {emojis.map((emoji) => (
              <EmojiRow
                key={emoji.id}
                guildId={guildId}
                emoji={emoji}
                canManage={canManage(emoji.user?.id)}
                isNew={newIds.has(emoji.id ?? '')}
              />
            ))}
          </div>
        </div>
      )}
    </FieldSet>
  );
};
