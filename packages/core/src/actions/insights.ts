import { DAY, GuildFeature, Routes } from '@core/constants';
import { hasGuildFeature } from '@core/guilds';
import type { Path } from '@core/lib';
import type { Guild, GuildInsights, InsightValue } from '@core/types';
import type { ActionContext } from './context';

/** One number for each week. */
const WEEKLY = 2;

const WEEKS = 6;

/** Smaller servers don't get any, unless they're verified or partnered. */
const MIN_MEMBERS = 500;

type Week = Record<string, string | number | null | undefined>;

/** The newest week comes first. */
const compareWeeks = ([current, previous]: Week[], name: string): InsightValue => {
  const value = current?.[name];
  const before = previous?.[name];

  if (typeof value !== 'number') {
    return { value: null, change: null };
  }

  return { value, change: typeof before === 'number' && before !== 0 ? ((value - before) / before) * 100 : null };
};

/** From the last Saturday, so there are only full weeks. */
const getPeriod = (now = new Date()) => ({
  start: new Date(now.getTime() - (now.getDay() + 1 + WEEKS * 7) * DAY).toISOString(),
  end: now.toISOString(),
});

export const hasInsights = (guild: Guild, memberCount: number) => {
  return (
    memberCount >= MIN_MEMBERS ||
    hasGuildFeature(guild, GuildFeature.Partnered) ||
    hasGuildFeature(guild, GuildFeature.Verified)
  );
};

export const createInsightActions = ({ rest }: ActionContext) => {
  const getWeeks = (path: Path) => rest.get<Week[]>(path, { query: { ...getPeriod(), interval: WEEKLY } });

  return {
    /**
     * How the last week was. What couldn't be loaded is null, and `error` says why. It has the code
     * `ErrorCode.TooFewMembers` when the server is too small.
     */
    get: async (guildId: string): Promise<GuildInsights> => {
      const answers = await Promise.allSettled([
        getWeeks(Routes.insights.engagement(guildId)),
        getWeeks(Routes.insights.growth(guildId)),
        getWeeks(Routes.insights.retention(guildId)),
      ]);

      const [engagement, growth, retention] = answers.map((answer) => {
        return answer.status === 'fulfilled' ? answer.value : [];
      });

      // It isn't known yet for the newest weeks.
      const retained = retention.filter((week) => 'pct_retained' in week);

      return {
        visitors: compareWeeks(engagement, 'visitors'),
        communicators: compareWeeks(engagement, 'communicators'),
        newMembers: compareWeeks(growth, 'new_members'),
        retention: compareWeeks(retained, 'pct_retained'),
        error: answers.find((answer) => answer.status === 'rejected')?.reason,
      };
    },
  };
};
