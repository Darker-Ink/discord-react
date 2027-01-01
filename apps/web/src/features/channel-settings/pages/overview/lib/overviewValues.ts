import {
  ForumLayout,
  ForumSortOrder,
  ForumTagMatch,
  getDefaultAutoArchive,
  VideoQuality,
  type Channel,
  type ForumTag,
} from '@discord/core';
import { createDraft } from '@/shared/lib/draft';

/** What the page changes, with what Discord takes for the ones that a channel doesn't have yet. */
export const getOverviewValues = (channel: Channel) => ({
  name: channel.name ?? '',
  type: channel.type,
  topic: channel.topic ?? '',
  nsfw: channel.nsfw ?? false,
  flags: channel.flags ?? 0,
  slowmode: channel.rate_limit_per_user ?? 0,

  /** In the threads of the channel. */
  threadSlowmode: channel.default_thread_rate_limit_per_user ?? 0,

  /** For new threads, in minutes. */
  defaultAutoArchive: getDefaultAutoArchive(channel),

  /** Of the thread itself. */
  autoArchive: channel.thread_metadata?.auto_archive_duration,

  isInvitable: channel.thread_metadata?.invitable ?? true,
  bitrate: channel.bitrate ?? 64_000,
  userLimit: channel.user_limit ?? 0,
  region: channel.rtc_region ?? null,
  videoQuality: channel.video_quality_mode ?? VideoQuality.Auto,
  reaction: channel.default_reaction_emoji ?? null,
  tagIds: channel.available_tags?.map(({ id }) => id) ?? [],
  sortOrder: channel.default_sort_order ?? ForumSortOrder.LatestActivity,
  layout: channel.default_forum_layout || ForumLayout.ListView,
  tagMatch: (channel.default_tag_setting ?? ForumTagMatch.Some) as ForumTagMatch,
});

export type OverviewValues = ReturnType<typeof getOverviewValues>;

export const overviewDraft = createDraft<OverviewValues>();

/** The tags of a forum in the order they're dragged to. New ones are at the end. */
export const sortTags = (tags: ForumTag[], tagIds: string[]) => {
  const getPlace = ({ id }: ForumTag) => (tagIds.includes(id) ? tagIds.indexOf(id) : tagIds.length);

  return tags.toSorted((a, b) => getPlace(a) - getPlace(b));
};
