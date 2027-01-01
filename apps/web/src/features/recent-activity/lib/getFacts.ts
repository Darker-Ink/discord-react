import {
  ActivityTrait,
  DAY,
  getActivityTrait,
  getSnowflakeTime,
  RecentActivityType,
  type RecentActivityEntry,
} from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  AppsIcon,
  FireIcon,
  FlashIcon,
  GameControllerIcon,
  MusicIcon,
  NewUserSimpleIcon,
  RetryIcon,
  StarShootingIcon,
  TimerIcon,
  TopicsIcon,
  TrophyIcon,
  TvIcon,
  type RecentActivityFact,
} from 'discord-mana';
import { getTimeSince } from './timeSince';

const NEW_RELEASE_DAYS = 7;
const MIN_STREAK = 3;
const STREAK_LENGTH = 2 * DAY;
const SECONDS_PER_HOUR = 3600;
const MONTH = 30 * DAY;

type Entry<Type extends RecentActivityEntry['content_type']> = Extract<RecentActivityEntry, { content_type: Type }>;

type MaybeFact = RecentActivityFact | false | undefined;

const getHours = (entry: RecentActivityEntry) => {
  return Math.round((getActivityTrait(entry, ActivityTrait.DurationSeconds)?.duration_seconds ?? 0) / SECONDS_PER_HOUR);
};

const getTime = (entry: RecentActivityEntry, icon: RecentActivityFact['icon']): RecentActivityFact => ({
  icon,
  ...getTimeSince(getSnowflakeTime(entry.id)),
});

/** The app itself is only a few days old. */
const getNewRelease = (applicationId: string | undefined): MaybeFact => {
  return (
    applicationId !== undefined &&
    Math.floor((Date.now() - getSnowflakeTime(applicationId)) / DAY) <= NEW_RELEASE_DAYS && {
      icon: StarShootingIcon,
      text: intl.string(t.MEMBER_LIST_CONTENT_FEED_NEW_RELEASE),
    }
  );
};

const getFirstTime = (entry: RecentActivityEntry): MaybeFact => {
  return (
    getActivityTrait(entry, ActivityTrait.FirstTime)?.first_time && {
      icon: NewUserSimpleIcon,
      text: intl.string(t.MEMBER_LIST_CONTENT_FEED_NEW_PLAYER),
    }
  );
};

const getStreak = (entry: RecentActivityEntry): MaybeFact => {
  const days = getActivityTrait(entry, ActivityTrait.StreakDays)?.streak_count_days ?? 0;
  const isRecent = Date.now() - getSnowflakeTime(entry.id) <= STREAK_LENGTH;

  return (
    days >= MIN_STREAK &&
    isRecent && {
      icon: FlashIcon,
      text: intl.formatToPlainString(t.MEMBER_LIST_CONTENT_FEED_STREAK_DAYS, { days }),
      a11yText: intl.formatToPlainString(t.MEMBER_LIST_CONTENT_FEED_STREAK_DAYS_A11Y, { days }),
    }
  );
};

const getTrend = (entry: RecentActivityEntry): MaybeFact => {
  return (
    Boolean(getActivityTrait(entry, ActivityTrait.Trending)?.trending) && {
      icon: FireIcon,
      text: intl.string(t.MEMBER_LIST_CONTENT_FEED_TRENDING),
    }
  );
};

const getReturn = (entry: RecentActivityEntry): MaybeFact => {
  const date = getActivityTrait(entry, ActivityTrait.Resurrected)?.resurrected_last_played;

  if (!date) {
    return undefined;
  }

  const passed = Date.now() - Date.parse(date);
  const months = Math.floor(passed / MONTH);

  return {
    icon: RetryIcon,

    text: intl.formatToPlainString(t.MEMBER_LIST_CONTENT_FEED_RESURRECTED_AFTER, {
      months,
      weeks: 0,
      days: months > 0 ? 0 : Math.floor(passed / DAY),
    }),
  };
};

const getMarathon = (entry: RecentActivityEntry): MaybeFact => {
  const hours = getHours(entry);

  return (
    getActivityTrait(entry, ActivityTrait.Marathon)?.marathon === true &&
    hours > 0 && {
      icon: TimerIcon,
      text: intl.formatToPlainString(t.MEMBER_LIST_CONTENT_FEED_MARATHON_TIME, { hours }),
      a11yText: intl.formatToPlainString(t.MEMBER_LIST_CONTENT_FEED_MARATHON_TIME_A11Y, { hours }),
    }
  );
};

/** Discord has it as "Season 1, Episode 2". */
const getEpisode = ({ extra }: Entry<typeof RecentActivityType.WatchedMedia>): MaybeFact => {
  const [, seasonNum, episodeNum] = /\w+ (\d+), \w+ (\d+)/.exec(extra.media_assets_large_text ?? '') ?? [];

  return (
    seasonNum !== undefined &&
    episodeNum !== undefined && {
      icon: TopicsIcon,
      text: intl.formatToPlainString(t.MEMBER_LIST_CONTENT_FEED_WATCH_SEASON_EPISODE, { seasonNum, episodeNum }),

      a11yText: intl.formatToPlainString(t.MEMBER_LIST_CONTENT_FEED_WATCH_SEASON_EPISODE_A11Y, {
        seasonNum,
        episodeNum,
      }),
    }
  );
};

const getTopGame = (entry: RecentActivityEntry): MaybeFact => {
  const time = intl.formatToPlainString(t.MEMBER_LIST_CONTENT_FEED_TIMESTAMP_HOURS_THIS_WEEK, {
    hours: getHours(entry),
  });

  return (
    getActivityTrait(entry, ActivityTrait.DurationSeconds) && {
      icon: TrophyIcon,
      text: `${intl.string(t.MEMBER_LIST_CONTENT_FEED_TOP_GAME)} — ${time}`,
    }
  );
};

const getAll = (entry: RecentActivityEntry): MaybeFact[] => {
  switch (entry.content_type) {
    case RecentActivityType.TopGame:
      return [getTopGame(entry)];

    case RecentActivityType.WatchedMedia:
      return [getTime(entry, TvIcon), getEpisode(entry)];

    case RecentActivityType.ListenedSession:
      return [getTime(entry, MusicIcon)];

    case RecentActivityType.LaunchedActivity:
      return [getTime(entry, AppsIcon), getNewRelease(entry.extra.application_id), getTrend(entry), getMarathon(entry)];

    default:
      return [
        getTime(entry, GameControllerIcon),
        getNewRelease(entry.extra.application_id),
        getFirstTime(entry),
        getStreak(entry),
        getTrend(entry),
        getReturn(entry),
        getMarathon(entry),
      ];
  }
};

/** The small facts on the card of an entry. */
export const getFacts = (entry: RecentActivityEntry) => {
  return getAll(entry).filter((fact): fact is RecentActivityFact => Boolean(fact));
};
