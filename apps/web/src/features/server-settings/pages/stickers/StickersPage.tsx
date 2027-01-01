import { ExpressionLimits } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Divider, Heading, Spinner, Stack, Text } from 'discord-mana';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { formatMaxSize } from '@/shared/components/FileDropField';
import { helpArticle } from '@/shared/lib/helpArticle';
import { StickerLevelCard } from './components/StickerLevelCard';
import { useServerStickers } from './hooks/useServerStickers';
import { getStickerLevels } from './lib/stickerLevels';
import styles from './StickersPage.module.css';

const UPLOAD_ARTICLE = '4403089981975';

const StickerLevels = () => {
  const guild = useOpenGuild();
  const stickers = useServerStickers(guild);

  return stickers ? (
    <Stack gap={24}>
      {getStickerLevels(guild, stickers).map((level) => (
        <StickerLevelCard key={level.level} guild={guild} level={level} />
      ))}
    </Stack>
  ) : (
    <Spinner />
  );
};

export const StickersPage = () => (
  <Stack gap={16}>
    <Heading variant="heading-lg/semibold">{intl.string(t.GUILD_SETTINGS_STICKERS)}</Heading>

    <Stack gap={8}>
      <Text variant="body-md/medium">{intl.string(t.GUILD_SETTINGS_STICKERS_UPLOAD_AUTO_RESIZE_HEADING)}</Text>

      <Text variant="body-sm/normal">
        {intl.format(t.GUILD_SETTINGS_STICKERS_UPLOAD_AUTO_RESIZE_INSTRUCTIONS, {
          fileSize: formatMaxSize(ExpressionLimits.StickerFile),
        })}
      </Text>

      <Text variant="body-sm/normal">
        {intl.format(t.GUILD_SETTINGS_STICKERS_UPLOAD_AUTO_RESIZE_HELP, { articleUrl: helpArticle(UPLOAD_ARTICLE) })}
      </Text>
    </Stack>

    <Divider className={styles.divider} />
    <StickerLevels />
  </Stack>
);
