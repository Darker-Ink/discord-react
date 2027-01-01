import type { Channel, TaskbarButton, TaskbarButtonName } from '@discord/core';
import { useEffect, useEffectEvent } from 'react';
import { intl, t } from '@discord/i18n';
import { useCamera, useCanShareVideo } from '@/features/voice';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useChannel } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';

const CallButtons = ({ channel }: { channel: Channel }) => {
  const camera = useCamera(channel, useCanShareVideo(channel));
  const selfDeaf = useClientStore('ownVoice', (voice) => voice.selfDeaf);
  const isMuted = useClientStore('ownVoice', ({ selfMute }) => selfMute) || selfDeaf;

  const click = useEffectEvent((name: TaskbarButtonName) => {
    const actions = {
      video: camera.toggle,
      mute: client.voice.toggleSelfMute,
      deafen: client.voice.toggleSelfDeaf,
      disconnect: client.voice.leave,
    };

    actions[name]();
  });

  useEffect(() => {
    const buttons: TaskbarButton[] = [
      { name: 'video', tooltip: camera.label, isActive: !camera.isOn, isDisabled: camera.isUnavailable },
      { name: 'mute', tooltip: intl.string(isMuted ? t.UNMUTE : t.MUTE), isActive: isMuted, isDisabled: false },
      { name: 'deafen', tooltip: intl.string(selfDeaf ? t.UNDEAFEN : t.DEAFEN), isActive: selfDeaf, isDisabled: false },
      { name: 'disconnect', tooltip: intl.string(t.DISCONNECT_SELF), isActive: true, isDisabled: false },
    ];

    window.desktop?.taskbar.setButtons(buttons);
  }, [camera.label, camera.isOn, camera.isUnavailable, isMuted, selfDeaf]);

  useEffect(() => window.desktop?.taskbar.onClick(click), []);
  useEffect(() => () => window.desktop?.taskbar.setButtons([]), []);

  return null;
};

/** Camera, mute, deafen and disconnect under the preview of the window in the taskbar. Only Windows has them. */
export const TaskbarButtons = () => {
  const channel = useChannel(useClientStore('ownVoice', ({ channelId }) => channelId));

  return channel && window.desktop?.platform === 'win32' ? <CallButtons channel={channel} /> : null;
};
