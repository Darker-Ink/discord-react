import type { VoiceDevice } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Text, VideoIcon } from 'discord-mana';
import { useEffect } from 'react';
import { getCameraPicture } from '@/features/screen-share/lib/cameraPictures';
import { helpArticle } from '@/shared/lib/helpArticle';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import styles from './DeviceList.module.css';
import listStyles from './SourceList.module.css';
import { SourceTile } from './SourceTile';

const HELP_ARTICLE = '360040816151';

const NoDevices = () => (
  <div className={listStyles.center}>
    <VideoIcon className={styles.icon} size="md" color="var(--icon-muted)" />

    <Text className={styles.title} variant="body-lg/medium" color="text-strong">
      {intl.string(t.GO_LIVE_DEVICE_SELECT_EMPTY_STATE_HEADER)}
    </Text>

    <Text className={styles.body} variant="body-sm/medium" color="text-subtle">
      {intl.string(t.GO_LIVE_DEVICE_SELECT_EMPTY_STATE_BODY)}
    </Text>

    <Text variant="body-sm/semibold">
      {intl.format(t.GO_LIVE_DEVICE_SELECT_EMPTY_STATE_LEARN_MORE, {
        helpdeskURL: helpArticle(HELP_ARTICLE),
      })}
    </Text>
  </div>
);

interface DeviceListProps {
  selectedId: string | null;
  onSelect: (device: VoiceDevice) => void;
}

/** Cameras and capture cards, which can be shared like a screen. */
export const DeviceList = ({ selectedId, onSelect }: DeviceListProps) => {
  const cameras = useClientStore('voiceSettings', ({ devices }) => devices.filter(({ kind }) => kind === 'camera'));

  useEffect(() => {
    void client.voice.loadDevices();
  }, []);

  if (cameras.length === 0) {
    return <NoDevices />;
  }

  return (
    <div className={listStyles.grid}>
      {cameras.map((camera, index) => (
        <SourceTile
          key={camera.id}
          name={camera.name}
          preview={getCameraPicture(index)}
          icon={<VideoIcon size="xs" />}
          action={intl.string(t.GO_LIVE_DEVICE_HOVER_CTA)}
          isSelected={camera.id === selectedId}
          onClick={() => onSelect(camera)}
        />
      ))}
    </div>
  );
};
