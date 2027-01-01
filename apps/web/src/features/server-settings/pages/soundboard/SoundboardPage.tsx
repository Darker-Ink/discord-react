import { getSoundSlots } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, Divider, Heading, Spinner, Stack, Text } from 'discord-mana';
import { useExpressionAccess } from '@/features/server-settings/hooks/useExpressionAccess';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { serverSettingsModals } from '@/features/server-settings/modals';
import { useEmojiGuilds } from '@/shared/hooks/useEmojiGuilds';
import { SoundTable } from './components/SoundTable';
import { useGuildSounds } from './hooks/useGuildSounds';
import styles from './SoundboardPage.module.css';

const SoundList = () => {
  const guild = useOpenGuild();
  const sounds = useGuildSounds(guild.id);
  const emojiGuilds = useEmojiGuilds();
  const { canCreate } = useExpressionAccess(guild.id);

  if (!sounds) {
    return <Spinner />;
  }

  const slots = getSoundSlots(guild);
  const freeSlots = Math.max(slots - sounds.length, 0);

  const uploadButton = (
    <Button
      text={intl.string(t.GUILD_SETTINGS_SOUNDBOARD_UPLOAD_SOUND)}
      disabled={freeSlots === 0 || !canCreate}
      onClick={() => void serverSettingsModals.sound.open({ guildId: guild.id, emojiGuilds })}
    />
  );

  return (
    <>
      <div>
        <Text variant="body-sm/normal" color="text-default" className={styles.description}>
          {intl.string(t.GUILD_SETTINGS_SOUNDBOARD_DESCRIPTION)}
        </Text>

        {sounds.length > 0 && <div className={styles.button}>{uploadButton}</div>}
      </div>

      {sounds.length > 0 ? (
        <>
          <Divider className={styles.divider} />
          <SoundTable guild={guild} sounds={sounds} slots={slots} freeSlots={freeSlots} />
        </>
      ) : (
        <div className={styles.empty}>
          <Heading variant="heading-lg/semibold" color="text-muted">
            {intl.string(t.NO_SOUNDS_TITLE)}
          </Heading>

          <Text variant="body-md/normal" color="text-muted" className={styles.emptyText}>
            {intl.string(t.NO_SOUNDS)}
          </Text>

          {uploadButton}
        </div>
      )}
    </>
  );
};

export const SoundboardPage = () => (
  <Stack gap={8}>
    <Heading variant="heading-lg/semibold">{intl.string(t.GUILD_SETTINGS_SOUNDBOARD)}</Heading>
    <SoundList />
  </Stack>
);
