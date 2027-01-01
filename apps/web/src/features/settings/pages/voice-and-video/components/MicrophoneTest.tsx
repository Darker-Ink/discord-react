import { intl, t } from '@discord/i18n';
import { Anchor, Button, Text, Tooltip } from 'discord-mana';
import { useEffect, useState } from 'react';
import { useIsSilent } from '@/features/settings/pages/voice-and-video/hooks/useIsSilent';
import { useMicrophoneLevel } from '@/features/settings/pages/voice-and-video/hooks/useMicrophoneLevel';
import { NO_INPUT_ARTICLE, TROUBLESHOOTING_ARTICLE } from '@/features/settings/pages/voice-and-video/lib/helpArticles';
import { LevelBars } from '@/features/voice';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { helpArticle } from '@/shared/lib/helpArticle';
import styles from './MicrophoneTest.module.css';

const NothingHeard = () => (
  <>
    <Text variant="body-xs/semibold" color="text-default">
      {intl.string(t.USER_SETTINGS_VOICE_MIC_TEST_VOICE_NO_INPUT_NOTICE_TITLE)}
    </Text>

    {intl.string(t.USER_SETTINGS_VOICE_MIC_TEST_VOICE_NO_INPUT_NOTICE)}

    <Anchor className={styles.help} href={helpArticle(NO_INPUT_ARTICLE)}>
      {intl.string(t.NOTICE_NO_INPUT_DETECTED_HELP_LINK_TEXT)}
    </Anchor>
  </>
);

/** Nobody in the user's call should hear the test, and the user shouldn't hear them over it. */
const useDeafenDuring = (isTesting: boolean) => {
  useEffect(() => {
    const { channelId, selfDeaf } = client.stores.ownVoice.getState();

    if (!isTesting || channelId === null || selfDeaf) {
      return;
    }

    client.voice.toggleSelfDeaf();

    return () => {
      if (client.stores.ownVoice.getState().selfDeaf) {
        client.voice.toggleSelfDeaf();
      }
    };
  }, [isTesting]);
};

/** Plays the user's own voice back to them. */
export const MicrophoneTest = () => {
  const [isTesting, setTesting] = useState(false);
  const isConnected = useClientStore('ownVoice', ({ channelId }) => channelId !== null);
  const { level } = useMicrophoneLevel({ isOn: isTesting, isHeard: true });
  const isSilent = useIsSilent(level, isTesting);
  const start = intl.string(t.USER_SETTINGS_VOICE_MIC_TEST_TITLE);
  const stop = intl.string(t.USER_SETTINGS_VOICE_MIC_TEST_BUTTON_ACTIVE);

  useDeafenDuring(isTesting);

  return (
    <div className={styles.container}>
      <div className={styles.test}>
        {/* As wide as the longer of the two, so that nothing moves. */}
        <div className={styles.button}>
          <div className={styles.sizer} aria-hidden inert>
            <Button text={stop.length >= start.length ? stop : start} />
          </div>

          <Tooltip text={isConnected && !isTesting ? intl.string(t.MIC_TEST_VOICE_CHANNEL_WARNING) : null}>
            <Button fullWidth text={isTesting ? stop : start} onClick={() => setTesting(!isTesting)} />
          </Tooltip>
        </div>

        <LevelBars isLarge level={level} className={styles.level} />

        <span className={styles.captionRegion} aria-live="polite" aria-atomic>
          <Text variant="body-xs/normal" color="text-subtle" className={styles.caption}>
            {isTesting && (isSilent ? <NothingHeard /> : intl.string(t.USER_SETTINGS_VOICE_MIC_TEST_VOICE_CAPTION))}
          </Text>
        </span>
      </div>

      <Text variant="body-sm/normal" color="text-subtle" style={{ visibility: isSilent ? 'hidden' : 'visible' }}>
        {intl.format(t.FORM_HELP_VOICE_VIDEO_TROUBLESHOOTING_GUIDE, { guideURL: helpArticle(TROUBLESHOOTING_ARTICLE) })}
      </Text>
    </div>
  );
};
