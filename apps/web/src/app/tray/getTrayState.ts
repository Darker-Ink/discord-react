import { isSpeaking, ME, type TrayIcon, type TrayState } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { branding, notifications } from '@discord/settings';
import { client } from '@/shared/lib/client';
import { APP_NAME, DISCORD_NAME } from '@/shared/lib/project';

const { friends, gameFriends, guildUnreads, ownVoice, privateChannels, speaking, voiceStates } = client.stores;

/** The stores that it's made of. */
export const TRAY_STORES = [friends, gameFriends, guildUnreads, ownVoice, privateChannels, speaking, voiceStates];

const isAnythingUnread = () => {
  return (
    notifications.get('unreadBadge') &&
    (privateChannels.getState().mentionCount > 0 ||
      friends.getState().incoming.length > 0 ||
      gameFriends.getState().incoming.length > 0 ||
      Object.values(guildUnreads.getState().unreads).some(({ isUnread }) => isUnread))
  );
};

const getCall = (): TrayState['call'] => {
  const { channelId, guildId, userId, selfMute, selfDeaf } = ownVoice.getState();

  if (channelId === null) {
    return null;
  }

  const state = voiceStates.getState().voiceStates[guildId ?? ME]?.[userId ?? ''];
  const isMutedByOthers = Boolean(state?.suppress || state?.mute);

  return {
    mute: {
      label: intl.string(state?.suppress ? t.SUPPRESSED : state?.mute ? t.SERVER_MUTED : t.MUTE),
      isOn: isMutedByOthers || selfMute || selfDeaf,
      isDisabled: isMutedByOthers,
    },

    deafen: {
      label: intl.string(state?.deaf ? t.SERVER_DEAFENED : t.DEAFEN),
      isOn: Boolean(state?.deaf) || selfDeaf,
      isDisabled: Boolean(state?.deaf),
    },

    settings: intl.string(t.DESKTOP_VOICE_VIDEO_SETTINGS),
  };
};

const getIcon = (call: TrayState['call']): TrayIcon => {
  if (!call) {
    return isAnythingUnread() ? 'unread' : 'default';
  }

  if (call.deafen.isOn) {
    return 'deafened';
  }

  if (call.mute.isOn) {
    return 'muted';
  }

  return isSpeaking(speaking.getState(), ownVoice.getState().userId ?? '') ? 'speaking' : 'connected';
};

export const getTrayState = (): TrayState => {
  const call = getCall();
  const appName = branding.get('isDiscord') ? DISCORD_NAME : APP_NAME;

  return {
    icon: getIcon(call),
    call,

    labels: {
      open: intl.formatToPlainString(t.SYSTEM_TRAY_OPEN_APP, { appName }),
      checkForUpdates: intl.string(t.SYSTEM_TRAY_CHECK_FOR_UPDATES),
      acknowledgements: intl.string(t.ACKNOWLEDGEMENTS),
      quit: intl.formatToPlainString(t.SYSTEM_TRAY_QUIT_APP, { appName }),
      closeHint: intl.string(t.SYSTEM_TRAY_CLOSE_HINT),
    },
  };
};
