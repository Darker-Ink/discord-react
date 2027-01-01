import { intl, t, type PlainMessage } from '@discord/i18n';
import { stopSoundPreview, type NotificationSound } from '@/features/notifications';
import { describeItems } from '@/features/settings/lib/nodes/describeItems';
import { category, link, list, related } from '@/features/settings/lib/nodes/define';
import { openSettings } from '@/features/settings/lib/openSettings';
import { isMuted, soundToggle } from '@/features/settings/lib/soundToggle';

const VISIBLE_COUNT = 4;
const NOTIFICATION_SOUNDS = 'notifications_sounds_category';

const getPushToTalkTerms = () => [intl.string(t.INPUT_MODE_PTT)];

/** The name that Discord has for each sound, which is in the key of its setting. */
const callSound = (name: string, sound: NotificationSound, title: PlainMessage, getSearchTerms?: () => string[]) =>
  soundToggle({ key: `sounds_list_item_${name}`, sound, title, getSearchTerms });

const callSounds = [
  callSound('deafen', 'deafen', t.SOUND_DEAFEN),
  callSound('undeafen', 'undeafen', t.SOUND_UNDEAFEN),
  callSound('mute', 'mute', t.MUTE),
  callSound('unmute', 'unmute', t.UNMUTE),
  callSound('camera_on', 'cameraOn', t.SOUND_CAMERA_ON),
  callSound('camera_off', 'cameraOff', t.SOUND_CAMERA_OFF),
  callSound('disconnect', 'disconnect', t.SOUND_VOICE_DISCONNECTED),
  callSound('ptt_start', 'pushToTalkStart', t.SOUND_PTT_ACTIVATE, getPushToTalkTerms),
  callSound('ptt_stop', 'pushToTalkStop', t.SOUND_PTT_DEACTIVATE, getPushToTalkTerms),
  callSound('user_join', 'userJoin', t.SOUND_USER_JOIN),
  callSound('user_leave', 'userLeave', t.SOUND_USER_LEAVE),
  callSound('user_moved', 'userMoved', t.SOUND_USER_MOVED),
  callSound('call_calling', 'outgoingRing', t.SOUND_OUTGOING_RING),
  callSound('stream_started', 'streamStart', t.SOUND_STREAM_STARTED),
  callSound('stream_ended', 'streamStop', t.SOUND_STREAM_STOPPED),
  callSound('stream_user_joined', 'viewerJoin', t.SOUND_VIEWER_JOIN),
  callSound('stream_user_left', 'viewerLeave', t.SOUND_VIEWER_LEAVE),
  callSound('reconnect', 'invitedToSpeak', t.SOUND_INVITED_TO_SPEAK),
];

export const soundsCategory = category({
  key: 'sounds_category',
  title: t.SOUNDS,

  useNotice: () =>
    isMuted.useValue()
      ? {
          type: 'warning',
          role: 'none',
          message: intl.format(t.SOUNDS_DISABLE_ALL_WARNING, { onClick: () => openSettings(NOTIFICATION_SOUNDS) }),
        }
      : undefined,

  items: [
    list({
      key: 'voice_and_video_sounds_list',
      visibleCount: VISIBLE_COUNT,

      useMoreTitle: (isExpanded, count) =>
        intl.formatToPlainString(isExpanded ? t.HIDE_X_SOUNDS : t.SHOW_X_MORE_SOUNDS, { count }),

      useMoreDescription: () => describeItems(callSounds.slice(VISIBLE_COUNT), { limit: 3 }),
      onShow: () => stopSoundPreview,
      items: callSounds,
    }),
    related({
      key: 'voice_and_video_sounds_related_settings',
      items: [
        link({
          key: 'voice_and_video_to_notification_sounds_navigator',
          to: NOTIFICATION_SOUNDS,
          description: t.USER_SETTINGS_NOTIFICATION_SOUNDS_NAVIGATOR_DESCRIPTION,
          getSearchTerms: () => [intl.string(t.USER_SETTINGS_NOTIFICATION_SOUNDS_NAVIGATOR_DESCRIPTION)],
        }),
      ],
    }),
  ],
});
