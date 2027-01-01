import moment from 'moment';

/** "a few seconds ago", "an hour ago" or "3 days ago". */
export const formatFromNow = (date: Date) => moment(date).fromNow();

/** "a few seconds", "an hour" or "3 days". */
export const formatSpan = (milliseconds: number) => moment.duration(milliseconds).humanize();
