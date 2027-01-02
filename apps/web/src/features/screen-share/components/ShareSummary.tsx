import { getStreamQuality, type VoiceDevice } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ScreenArrowIcon, SettingsIcon, Text, VoiceXIcon } from 'discord-mana';
import clsx from 'clsx';
import { Fragment, type ReactNode } from 'react';
import { useDevices } from '@/features/voice';
import { useStreamer } from '@/features/screen-share/hooks/useStreamer';
import { useStreamSettings } from '@/features/screen-share/hooks/useStreamSettings';
import { getHeightText, getPresetName, getPresetPurpose } from '@/features/screen-share/lib/qualityText';
import styles from './ShareSummary.module.css';

interface ShareSummaryProps {
  /** What's shared, when it's chosen before it's shared. */
  camera: VoiceDevice | null;

  /** Heard with a device. */
  microphoneId: string | null;
}

const MutedNote = () => (
  <span className={styles.note}>
    <VoiceXIcon className={clsx(styles.noteIcon, styles.mutedIcon)} size="xxs" color="currentColor" />
    {intl.string(t.GO_LIVE_STREAM_MUTED)}
  </span>
);

const PresetNote = ({ preset }: { preset: number }) => (
  <span className={styles.note}>
    <SettingsIcon className={styles.noteIcon} size="xxs" color="currentColor" />
    {getPresetName(preset)}
  </span>
);

/** What the stream will be like: "Gaming", and "Smoother video • 720p • 30fps" below. */
export const ShareSummary = ({ camera, microphoneId }: ShareSummaryProps) => {
  const settings = useStreamSettings();
  const { height, frameRate } = getStreamQuality(settings, useStreamer());
  const { options: microphones } = useDevices('input');
  const microphone = microphones.find(({ id }) => id === microphoneId) ?? microphones[0];

  const details: [id: string, content: ReactNode][] = [
    ['preset', camera && <PresetNote preset={settings.preset} />],
    ['purpose', camera ? null : getPresetPurpose(settings.preset)],
    ['height', getHeightText(height)],
    ['frameRate', `${frameRate}fps`],
    ['muted', settings.hasSound ? null : <MutedNote />],
    ['microphone', microphoneId === null ? null : microphone.name],
  ];

  return (
    <div className={styles.summary}>
      {camera && <ScreenArrowIcon className={styles.cameraIcon} size="md" color="currentColor" />}

      <div className={styles.texts}>
        <Text className={styles.name} variant="body-md/semibold" color="text-strong">
          {camera?.name ?? getPresetName(settings.preset)}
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
    </div>
  );
};
