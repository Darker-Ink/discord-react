import { intl, t } from '@discord/i18n';
import type { Listening } from './getListening';

const NAME = 'Spotify';

export const describeUnavailable = () => intl.formatToPlainString(t.USER_ACTIVITY_NOT_DETECTED, { name: NAME });

export const getPlayLabel = (hasAccount: boolean) => {
  return intl.formatToPlainString(hasAccount ? t.USER_ACTIVITY_PLAY_ON_PLATFORM : t.USER_ACTIVITY_CONNECT_PLATFORM, {
    platform: NAME,
  });
};

/** Why the user can't play the song. */
export const describePlay = ({ isSelf, isSameTrack, isUnavailable }: Listening) => {
  if (isSelf) {
    return intl.string(t.USER_ACTIVITY_CANNOT_PLAY_SELF);
  }

  if (isSameTrack) {
    return intl.string(t.USER_ACTIVITY_ALREADY_PLAYING);
  }

  return isUnavailable ? describeUnavailable() : undefined;
};

/** What listening along does, or why the user can't. */
export const describeListenAlong = ({ isSelf, isAlong, isUnavailable }: Listening, name: string) => {
  if (isSelf) {
    return intl.string(t.USER_ACTIVITY_CANNOT_SYNC_SELF);
  }

  if (isAlong) {
    return intl.string(t.USER_ACTIVITY_ALREADY_SYNCING);
  }

  return isUnavailable
    ? describeUnavailable()
    : intl.formatToPlainString(t.USER_ACTIVITY_LISTEN_ALONG_DESCRIPTION, { name });
};

/** On the button of an invite. */
export const getJoinLabel = (hasAccount: boolean) => (hasAccount ? intl.string(t.JOIN) : getPlayLabel(false));
