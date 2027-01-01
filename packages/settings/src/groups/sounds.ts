import { t } from '@discord/i18n';
import { defineSettings } from '@settings/defineSettings';
import { toggle } from '@settings/definitions';

export const sounds = defineSettings({
  id: 'sounds',
  title: t.NOTIFICATION_SOUNDS,
  hasOwnPage: true,
  settings: {
    message: toggle({ label: t.NEW_MESSAGE, default: true }),
    messageInView: toggle({ label: t.USER_SETTINGS_CURRENT_CHANNEL_NOTIFICATION_SETTING, default: false }),
    incomingRing: toggle({ label: t.SOUND_INCOMING_RING, default: true }),

    deafen: toggle({ label: t.SOUND_DEAFEN, default: true }),
    undeafen: toggle({ label: t.SOUND_UNDEAFEN, default: true }),
    mute: toggle({ label: t.MUTE, default: true }),
    unmute: toggle({ label: t.UNMUTE, default: true }),
    cameraOn: toggle({ label: t.SOUND_CAMERA_ON, default: true }),
    cameraOff: toggle({ label: t.SOUND_CAMERA_OFF, default: true }),
    disconnect: toggle({ label: t.SOUND_VOICE_DISCONNECTED, default: true }),
    pushToTalkStart: toggle({ label: t.SOUND_PTT_ACTIVATE, default: true }),
    pushToTalkStop: toggle({ label: t.SOUND_PTT_DEACTIVATE, default: true }),
    userJoin: toggle({ label: t.SOUND_USER_JOIN, default: true }),
    userLeave: toggle({ label: t.SOUND_USER_LEAVE, default: true }),
    userMoved: toggle({ label: t.SOUND_USER_MOVED, default: true }),
    outgoingRing: toggle({ label: t.SOUND_OUTGOING_RING, default: true }),
    streamStart: toggle({ label: t.SOUND_STREAM_STARTED, default: true }),
    streamStop: toggle({ label: t.SOUND_STREAM_STOPPED, default: true }),
    viewerJoin: toggle({ label: t.SOUND_VIEWER_JOIN, default: true }),
    viewerLeave: toggle({ label: t.SOUND_VIEWER_LEAVE, default: true }),
    invitedToSpeak: toggle({ label: t.SOUND_INVITED_TO_SPEAK, default: true }),

    isMuted: toggle({
      label: t.SOUND_DISABLE_ALL,
      description: t.DISABLE_ALL_NOTIFICATION_SOUNDS_DESCRIPTION,
      default: false,
    }),
  },
});
