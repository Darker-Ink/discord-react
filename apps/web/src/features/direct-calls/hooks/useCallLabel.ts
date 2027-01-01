import { intl, t } from '@discord/i18n';
import { useCallState } from './useCallState';

/** What screen readers say about the call of a DM or group. Null without one. */
export const useCallLabel = (channelId: string) => {
  const { isIncoming, isActive } = useCallState(channelId);

  if (isIncoming) {
    return intl.string(t.INCOMING_CALL);
  }

  return isActive ? intl.string(t.ONGOING_CALL) : null;
};
