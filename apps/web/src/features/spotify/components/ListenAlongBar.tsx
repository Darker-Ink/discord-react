import { HelpArticle } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { CircleInformationIcon, Text, XSmallIcon } from 'discord-mana';
import { useListeningParty } from '@/features/spotify/hooks/useListeningParty';
import { PanelButton } from '@/shared/components/PanelButton';
import { client } from '@/shared/lib/client';
import { helpArticle } from '@/shared/lib/helpArticle';
import styles from './ListenAlongBar.module.css';
import { Listeners } from './Listeners';

const ICON = { size: 'custom', width: 20, height: 20, color: 'currentColor' } as const;

const openHelp = () => void window.open(helpArticle(HelpArticle.SpotifyConnection), '_blank', 'noopener,noreferrer');

/** Who listens along, over the user's own panel. */
export const ListenAlongBar = () => {
  const { hostId, isHost, people } = useListeningParty();

  if (people.length < 2) {
    return null;
  }

  return (
    <div className={styles.bar}>
      <div>
        <Text className={styles.title} variant="body-md/medium" color="none">
          {isHost
            ? intl.formatToPlainString(t.SPOTIFY_LISTEN_ALONG_TITLE_HOST, { count: people.length })
            : intl.string(t.SPOTIFY_LISTEN_ALONG_TITLE_LISTENER)}
        </Text>

        <Text className={styles.subtitle} variant="body-xs/medium" color="none">
          {intl.string(t.SPOTIFY_LISTEN_ALONG_SUBTITLE_LISTENER)}
        </Text>
      </div>

      <Listeners people={people} hostId={hostId} max={isHost ? 5 : 4} />

      <div className={styles.button}>
        {isHost ? (
          <PanelButton label={intl.string(t.SPOTIFY_LISTEN_ALONG_INFO)} onClick={openHelp}>
            <CircleInformationIcon {...ICON} />
          </PanelButton>
        ) : (
          <PanelButton
            label={intl.string(t.SPOTIFY_LISTEN_ALONG_STOP)}
            onClick={() => client.spotify.stopListeningAlong()}
          >
            <XSmallIcon {...ICON} />
          </PanelButton>
        )}
      </div>
    </div>
  );
};
