import { SOURCE_HEIGHT, StreamPreset, type ScreenSourceKind, type VoiceDevice } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import {
  ScrollerAuto,
  BaseModal,
  BrowserIcon,
  Button,
  ScreenIcon,
  VideoIcon,
  type ModalRenderProps,
} from 'discord-mana';
import { useState } from 'react';
import { findMicrophone } from '@/features/screen-share/lib/findMicrophone';
import { share, shareChoice } from '@/features/screen-share/lib/shareScreen';
import { SegmentedControl, type Segment } from '@/shared/components/SegmentedControl';
import { client } from '@/shared/lib/client';
import { DeviceList } from './DeviceList';
import styles from './GoLiveModal.module.css';
import { ShareOptionsButton } from './ShareOptionsButton';
import { ShareSummary } from './ShareSummary';
import { SourceList } from './SourceList';
import { SystemPickerStep } from './SystemPickerStep';

type Tab = ScreenSourceKind | 'device';

/** What the system uses when nobody chose another one. */
const USUAL_MICROPHONE = 'default';

/** In the desktop app: what to share, and how. */
export const GoLiveModal = ({ transitionState, onClose }: ModalRenderProps) => {
  const hasSystemPicker = window.desktop?.screens.hasSystemPicker ?? false;
  const [tab, setTab] = useState<Tab>('window');
  const [pickedKind, setPickedKind] = useState<ScreenSourceKind | null>(null);
  const [camera, setCamera] = useState<VoiceDevice | null>(null);

  const [microphoneId, setMicrophoneId] = useState(() => {
    return client.stores.voiceSettings.getState().settings.inputDeviceId ?? USUAL_MICROPHONE;
  });

  const isDevice = tab === 'device';

  const tabs: Segment<Tab>[] = [
    { id: 'window', label: intl.string(t.GO_LIVE_MODAL_APPLICATIONS), Icon: BrowserIcon },
    { id: 'screen', label: intl.string(t.GO_LIVE_MODAL_ENTIRE_SCREEN), Icon: ScreenIcon },
    { id: 'device', label: intl.string(t.GO_LIVE_MODAL_DEVICES), Icon: VideoIcon },
  ];

  const openTab = (next: Tab) => {
    setTab(next);
    setCamera(null);

    if (next !== 'device') {
      return;
    }

    // Capture cards have no text to keep sharp, and no size of their own.
    const { preset, height } = client.stores.streamSettings.getState().settings;

    client.streams.setSettings({
      preset: preset === StreamPreset.Documents ? StreamPreset.Video : preset,
      height: height === SOURCE_HEIGHT ? 720 : height,
    });
  };

  const selectCamera = (device: VoiceDevice) => {
    const { devices } = client.stores.voiceSettings.getState();

    const microphone = findMicrophone(
      device,
      devices.filter(({ kind }) => kind === 'input'),
    );

    setCamera(device);
    setMicrophoneId(microphone?.id ?? USUAL_MICROPHONE);
  };

  const finish = (isShared: boolean) => {
    if (isShared) {
      onClose();
    }
  };

  const shareDevice = async () => {
    if (camera) {
      finish((await share({ device: { cameraId: camera.id, microphoneId } })) === null);
    }
  };

  const renderContent = () => {
    if (isDevice) {
      return <DeviceList selectedId={camera?.id ?? null} onSelect={selectCamera} />;
    }

    return hasSystemPicker ? (
      <SystemPickerStep selected={pickedKind} onSelect={setPickedKind} />
    ) : (
      <SourceList kind={tab} onSelect={({ id }) => void shareChoice({ id }).then(finish)} />
    );
  };

  const renderButton = () => {
    if (isDevice) {
      return (
        <Button text={intl.string(t.GO_LIVE_MODAL_STREAM_CTA)} disabled={!camera} onClick={() => void shareDevice()} />
      );
    }

    return (
      hasSystemPicker && (
        <Button
          text={intl.string(t.GO_LIVE_MODAL_NATIVE_SELECT_CTA)}
          disabled={pickedKind === null}
          onClick={() => pickedKind && void shareChoice({ picks: pickedKind }).then(finish)}
        />
      )
    );
  };

  return (
    <BaseModal
      transitionState={transitionState}
      onClose={onClose}
      size="xl"
      aria-label={intl.string(t.SHARE_YOUR_SCREEN)}
    >
      <div className={clsx(styles.modal, hasSystemPicker && styles.small)}>
        <div className={styles.header}>
          <SegmentedControl
            segments={hasSystemPicker ? tabs.filter(({ id }) => id !== 'screen') : tabs}
            selectedId={tab}
            onSelect={openTab}
          />
        </div>

        <ScrollerAuto className={styles.content}>{renderContent()}</ScrollerAuto>

        <div className={styles.footer}>
          <ShareSummary camera={camera} microphoneId={isDevice ? microphoneId : null} />

          <div className={styles.buttons}>
            {renderButton()}
            <ShareOptionsButton isDevice={isDevice} microphoneId={microphoneId} onMicrophoneChange={setMicrophoneId} />
          </div>
        </div>
      </div>
    </BaseModal>
  );
};
