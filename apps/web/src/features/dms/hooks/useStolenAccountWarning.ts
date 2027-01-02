import { SafetyWarningType, type Channel } from '@discord/core';

/** Discord's warning that the account of the other person in a DM may be stolen, until it's hidden. */
export const useStolenAccountWarning = (channel: Channel) => {
  if (channel.is_message_request || channel.is_spam) {
    return undefined;
  }

  return channel.safety_warnings?.find(({ type, expiry, dismiss_timestamp: dismissedAt }) => {
    return type === SafetyWarningType.StolenAccount && !dismissedAt && !(expiry && Date.parse(expiry) <= Date.now());
  });
};
