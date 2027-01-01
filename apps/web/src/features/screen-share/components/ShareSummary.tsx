import { getStreamQuality } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Text, VoiceXIcon } from 'discord-mana';
import { Fragment, type ReactNode } from 'react';
import { useStreamer } from '@/features/screen-share/hooks/useStreamer';
import { useStreamSettings } from '@/features/screen-share/hooks/useStreamSettings';
import { getHeightText, getPresetName, getPresetPurpose } from '@/features/screen-share/lib/qualityText';
import styles from './ShareSummary.module.css';

const MutedNote = () => (
  <span className={styles.muted}>
    <VoiceXIcon className={styles.mutedIcon} size="xxs" color="currentColor" />
    {intl.string(t.GO_LIVE_STREAM_MUTED)}
  </span>
);

/** What the stream will be like: "Gaming", and "Smoother video • 720p • 30fps" below. */
export const ShareSummary = () => {
  const settings = useStreamSettings();
  const { height, frameRate } = getStreamQuality(settings, useStreamer());

  const details: [id: string, content: ReactNode][] = [
    ['purpose', getPresetPurpose(settings.preset)],
    ['height', getHeightText(height)],
    ['frameRate', `${frameRate}fps`],
    ['muted', settings.hasSound ? null : <MutedNote />],
  ];

  return (
    <div className={styles.summary}>
      <Text className={styles.name} variant="body-md/semibold" color="text-strong">
        {getPresetName(settings.preset)}
      </Text>

      <Text className={styles.details} variant="body-xs/medium" color="text-muted">
        {details
          .filter(([, content]) => content !== null)
          .map(([id, content], index) => (
            <Fragment key={id}>
              {index > 0 && <span className={styles.dot}>•</span>}
              <span>{content}</span>
            </Fragment>
          ))}
      </Text>
    </div>
  );
};
