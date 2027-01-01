import moment from 'moment';

/** "a few seconds ago", "an hour ago" or "3 days ago". */
export const formatFromNow = (date: Date) => moment(date).fromNow();
