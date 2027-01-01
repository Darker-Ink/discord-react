import { intl, t } from '@discord-react/intl';

const MORNING = 9;
const AFTERNOON = 13;

/** When a message can be scheduled for, next to a time of one's own. */
export const getScheduleLabels = () => {
  const hour = new Date().getHours();

  return [
    intl.string(hour < MORNING ? t.SCHEDULED_MESSAGES_TODAY_MORNING : t.SCHEDULED_MESSAGES_TOMORROW_MORNING),
    intl.string(hour < AFTERNOON ? t.SCHEDULED_MESSAGES_TODAY_AFTERNOON : t.SCHEDULED_MESSAGES_TOMORROW_AFTERNOON),
    intl.string(t.SCHEDULED_MESSAGES_NEXT_WEEK),
  ];
};
