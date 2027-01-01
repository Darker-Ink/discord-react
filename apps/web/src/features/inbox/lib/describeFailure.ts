import { ScheduledMessageState } from '@discord/core';
import { intl, t } from '@discord/i18n';

/** Why a scheduled message wasn't sent. */
export const describeFailure = (state: number) => {
  switch (state) {
    case ScheduledMessageState.NotAllowed:
      return intl.string(t.SCHEDULED_MESSAGES_FAILED_SEND_FORBIDDEN);

    case ScheduledMessageState.UnknownChannel:
      return intl.string(t.SCHEDULED_MESSAGES_FAILED_SEND_CHANNEL_NOT_FOUND);

    case ScheduledMessageState.SendFailed:
      return intl.string(t.SCHEDULED_MESSAGES_FAILED_SEND_MESSAGE_SEND_FLOW);

    default:
      return intl.string(t.SCHEDULED_MESSAGES_FAILED_SEND_OTHER);
  }
};
