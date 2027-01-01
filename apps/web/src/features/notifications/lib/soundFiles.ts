import cameraOff from '@/features/notifications/assets/camera-off.mp3';
import cameraOn from '@/features/notifications/assets/camera-on.mp3';
import deafen from '@/features/notifications/assets/deafen.mp3';
import disconnect from '@/features/notifications/assets/disconnect.mp3';
import incomingRing from '@/features/notifications/assets/incoming-ring.mp3';
import invitedToSpeak from '@/features/notifications/assets/invited-to-speak.mp3';
import messageInView from '@/features/notifications/assets/message-in-view.mp3';
import message from '@/features/notifications/assets/message.mp3';
import mute from '@/features/notifications/assets/mute.mp3';
import outgoingRing from '@/features/notifications/assets/outgoing-ring.mp3';
import pushToTalkStart from '@/features/notifications/assets/ptt-start.mp3';
import pushToTalkStop from '@/features/notifications/assets/ptt-stop.mp3';
import streamStart from '@/features/notifications/assets/stream-start.mp3';
import streamStop from '@/features/notifications/assets/stream-stop.mp3';
import undeafen from '@/features/notifications/assets/undeafen.mp3';
import unmute from '@/features/notifications/assets/unmute.mp3';
import userJoin from '@/features/notifications/assets/user-join.mp3';
import userLeave from '@/features/notifications/assets/user-leave.mp3';
import userMoved from '@/features/notifications/assets/user-moved.mp3';
import viewerJoin from '@/features/notifications/assets/viewer-join.mp3';
import viewerLeave from '@/features/notifications/assets/viewer-leave.mp3';

/** By the name of the setting that turns each one off. */
export const SOUND_FILES = {
  message,
  messageInView,
  incomingRing,
  outgoingRing,
  deafen,
  undeafen,
  mute,
  unmute,
  cameraOn,
  cameraOff,
  disconnect,
  pushToTalkStart,
  pushToTalkStop,
  userJoin,
  userLeave,
  userMoved,
  streamStart,
  streamStop,
  viewerJoin,
  viewerLeave,
  invitedToSpeak,
};

export type NotificationSound = keyof typeof SOUND_FILES;
