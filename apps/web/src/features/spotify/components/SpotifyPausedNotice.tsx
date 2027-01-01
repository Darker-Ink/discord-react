import { HelpArticle } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { GlobalBanner } from 'discord-mana';
import { openSettings } from '@/features/settings';
import { HelpLink } from '@/shared/components/ExternalLink';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

/** Discord pauses the user's music when they talk for a while, so that others don't hear it. */
export const SpotifyPausedNotice = () => {
  const isPaused = useClientStore('spotify', ({ isPausedForVoice }) => isPausedForVoice);

  return (
    isPaused && (
      <GlobalBanner
        variant="status"
        type="critical"
        role="status"
        message={
          <>
            {intl.string(t.NOTICE_SPOTIFY_AUTO_PAUSED)}{' '}
            <HelpLink article={HelpArticle.SpotifyAutoPause}>{intl.string(t.SPOTIFY_LISTEN_ALONG_INFO)}</HelpLink>
          </>
        }
        primaryAction={{
          text: intl.string(t.VOICE_SETTINGS),
          onClick: () => openSettings('voice_and_video_panel'),
        }}
        onDismiss={() => client.spotify.dismissVoicePause()}
      />
    )
  );
};
