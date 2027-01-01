import { intl, t } from '@discord/i18n';
import { Heading, Spinner, Stack, Text } from 'discord-mana';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { countEmojis } from '@/features/server-settings/lib/emojiServers';
import { UploadArea } from '@/shared/components/UploadArea';
import { EmojiTable } from './components/EmojiTable';
import { EmojiUploader } from './components/EmojiUploader';
import styles from './EmojiPage.module.css';
import { useNewIds } from './hooks/useNewIds';
import { useServerEmojis } from './hooks/useServerEmojis';
import { uploadEmojiFiles } from './lib/uploadEmojis';

const EmojiList = () => {
  const guild = useOpenGuild();
  const emojis = useServerEmojis(guild);
  const newIds = useNewIds(emojis?.flatMap(({ id }) => id ?? []));
  const { free, freeAnimated } = countEmojis(guild);

  if (!emojis) {
    return <Spinner className={styles.spinner} />;
  }

  if (emojis.length === 0) {
    return (
      <Stack gap={8} className={styles.empty}>
        <Heading variant="heading-lg/semibold" color="text-muted">
          {intl.string(t.NO_EMOJI_TITLE)}
        </Heading>

        <Text variant="body-md/normal" color="text-muted">
          {intl.string(t.NO_EMOJI)}
        </Text>
      </Stack>
    );
  }

  return (
    <div>
      <EmojiTable
        guildId={guild.id}
        title={t.EMOJI}
        emojis={emojis.filter(({ animated }) => !animated)}
        freeSlots={free}
        newIds={newIds}
      />

      <EmojiTable
        guildId={guild.id}
        title={t.ANIMATED_EMOJI}
        emojis={emojis.filter(({ animated }) => animated)}
        freeSlots={freeAnimated}
        newIds={newIds}
      />
    </div>
  );
};

export const EmojiPage = () => {
  const guild = useOpenGuild();
  const { slots, free, freeAnimated } = countEmojis(guild);

  return (
    <div>
      {(free > 0 || freeAnimated > 0) && (
        <UploadArea
          className={styles.uploadArea}
          title={intl.string(t.UPLOAD_EMOJI)}
          description={intl.string(t.UPLOAD_EMOJI_INSTRUCTIONS)}
          onDrop={(files) => uploadEmojiFiles(guild.id, files)}
        />
      )}

      <Stack gap={20}>
        <Stack gap={4}>
          <Heading variant="heading-lg/semibold">{intl.string(t.EMOJI)}</Heading>

          <Text variant="body-md/normal">
            {intl.format(t.GUILD_SETTINGS_EMOJI_UPLOAD_TO_SERVER_DESCRIPTION, { count: slots })}
          </Text>
        </Stack>

        <EmojiUploader guildId={guild.id} />
        <EmojiList />
      </Stack>
    </div>
  );
};
