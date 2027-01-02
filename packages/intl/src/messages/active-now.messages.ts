import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './active-now' };

export default defineMessages({
  ACTIVITY_FEED_NOW_PLAYING_ACTION_GO_TO_SERVER: 'Go to Server',
  ACTIVITY_FEED_NOW_PLAYING_ACTION_JOIN_CHANNEL: 'Join Channel',
  ACTIVITY_FEED_NOW_PLAYING_HEADER_TWO_KNOWN:
    '**{user1}**, **{user2}**, and {extras, plural, one {# other} other {# others}}',
  ACTIVITY_FEED_NOW_PLAYING_HEADER_TWO_KNOWN_ONLY: '**{user1}** and **{user2}**',
  ACTIVITY_FEED_NOW_PLAYING_IN_A_VOICE_CHANNEL: 'In a Voice Channel',
  ACTIVITY_FEED_NOW_PLAYING_LISTENING: 'Listening to {name}',
  ACTIVITY_FEED_NOW_PLAYING_MULTIPLE_GAMES: 'Playing Multiple Games',
  ACTIVITY_FEED_NOW_STREAMING_TWITCH: 'Streaming on Twitch',
  ACTIVITY_FEED_SINGLE_MEMBER_LIST_HEADER: '{memberCount, plural, one {# Person} other {# People}}',
  ACTIVITY_FEED_USER_PLAYING_FOR_DAYS: '{name} – {time}d',
  ACTIVITY_FEED_USER_PLAYING_FOR_HOURS: '{name} – {time}h',
  ACTIVITY_FEED_USER_PLAYING_FOR_MINUTES: '{name} – {time}m',
  ACTIVITY_FEED_USER_PLAYING_JUST_STARTED: '{name} - just now',
  USER_ACTIVITY_TIMESTAMP_START: '{duration} elapsed',
  WATCH_USER_STREAM: "Watch {streamerName}'s Stream",
});
