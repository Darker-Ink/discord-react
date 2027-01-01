import { ALL_SERVERS, getEntranceSound } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { FieldSet, Heading, InlineNotice, NitroWheelIcon } from 'discord-mana';
import { useEffect, useState } from 'react';
import { SOUNDBOARD_ARTICLE } from '@/features/settings/pages/voice-and-video/lib/helpArticles';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { helpArticle } from '@/shared/lib/helpArticle';
import { ChosenSound } from './ChosenSound';
import styles from './EntranceSounds.module.css';
import { EntranceServerSelect } from './EntranceServerSelect';
import { useSound } from './useSound';

/** What others hear when the user joins a voice channel. Every server can have another sound. */
export const EntranceSounds = () => {
  const [guildId, setGuildId] = useState(ALL_SERVERS);
  const entrance = useClientStore('userSettings', ({ settings }) => getEntranceSound(settings, guildId));
  const { sound, isLoaded } = useSound(entrance);

  useEffect(() => {
    void client.expressions.loadSounds();
  }, []);

  return (
    <FieldSet
      label={intl.string(t.CALL_SOUNDS_SETTINGS)}
      description={intl.format(t.CALL_SOUNDS_SETTINGS_DESCRIPTION_2, {
        helpdeskArticle: helpArticle(SOUNDBOARD_ARTICLE),
      })}
    >
      <EntranceServerSelect guildId={guildId} onChange={setGuildId} />

      <div>
        <Heading variant="body-md/medium" className={styles.title}>
          {intl.string(t.DESKTOP_CALL_SOUNDS_SETTINGS_JOIN_SOUND)}
          <NitroWheelIcon size="custom" width={16} height={16} color="currentColor" className={styles.nitro} />
        </Heading>

        <ChosenSound
          sound={sound}
          isInherited={entrance?.isInherited ?? false}
          onSelect={(next) =>
            client.settings.setEntranceSound(guildId, next && { soundId: next.sound_id, guildId: next.guild_id })
          }
        />

        {entrance && isLoaded && !sound && (
          <div className={styles.notice}>
            <InlineNotice type="warning" role="status" message={intl.string(t.CALL_SOUNDS_SETTINGS_SOUND_REMOVED)} />
          </div>
        )}
      </div>
    </FieldSet>
  );
};
