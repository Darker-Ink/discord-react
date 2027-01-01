import { intl, t } from '@discord/i18n';
import { isIncoming, type Person } from './people';

/** What screen readers say for a button of a request. Says the game too when it's from one. */
export const getRequestLabel = (person: Person, action: string, name: string, application?: string) => {
  const isReceived = isIncoming(person);

  if (application) {
    return intl.formatToPlainString(
      isReceived
        ? t.FRIENDS_ROW_ACTION_BUTTON_ACCESSIBILITY_LABEL_INCOMING_REQUEST_WITH_APPLICATION
        : t.FRIENDS_ROW_ACTION_BUTTON_ACCESSIBILITY_LABEL_OUTGOING_REQUEST_WITH_APPLICATION,
      { action, name, application },
    );
  }

  return intl.formatToPlainString(
    isReceived
      ? t.FRIENDS_ROW_ACTION_BUTTON_ACCESSIBILITY_LABEL_INCOMING_REQUEST
      : t.FRIENDS_ROW_ACTION_BUTTON_ACCESSIBILITY_LABEL_OUTGOING_REQUEST,
    { action, name },
  );
};
