import { intl, t } from '@discord-react/intl';

export const describeInterested = (count: number) =>
  intl.formatToPlainString(t.GUILD_EVENT_INTERESTED_COUNT, { count });
