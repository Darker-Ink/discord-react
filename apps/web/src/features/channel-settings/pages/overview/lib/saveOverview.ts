import { isForum, isThread, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import type { RESTPatchAPIChannelJSONBody } from 'discord-api-types/v10';
import { FormError } from '@/features/modals';
import { client } from '@/shared/lib/client';
import { untilChange } from '@/shared/lib/untilChange';
import { getOverviewValues, sortTags, type OverviewValues } from './overviewValues';

/** Everything that the channel has goes along, also what didn't change. What it doesn't have only does when it's new. */
const toBody = (channel: Channel, changes: Partial<OverviewValues>) => {
  const { name, type, topic, nsfw, flags, bitrate, userLimit, slowmode } = {
    ...getOverviewValues(channel),
    ...changes,
  };

  const { thread_metadata: thread, available_tags: tags } = channel;

  return {
    name: isThread(channel) ? name.trim() : name,
    type,
    topic,
    nsfw,
    flags,
    bitrate,
    user_limit: userLimit,
    rate_limit_per_user: slowmode,
    default_thread_rate_limit_per_user: changes.threadSlowmode ?? channel.default_thread_rate_limit_per_user,
    default_auto_archive_duration: changes.defaultAutoArchive ?? channel.default_auto_archive_duration,
    auto_archive_duration: changes.autoArchive ?? thread?.auto_archive_duration,
    invitable: changes.isInvitable ?? thread?.invitable,
    locked: thread?.locked,
    rtc_region: changes.region === undefined ? channel.rtc_region : changes.region,
    video_quality_mode: changes.videoQuality ?? channel.video_quality_mode,
    default_reaction_emoji: changes.reaction === undefined ? channel.default_reaction_emoji : changes.reaction,

    available_tags: (isForum(channel) ? sortTags(tags ?? [], changes.tagIds ?? []) : undefined)?.map((tag) => ({
      ...tag,
      emoji_name: tag.emoji_id ? undefined : tag.emoji_name,
    })),

    default_sort_order: changes.sortOrder ?? channel.default_sort_order,
    default_forum_layout: changes.layout ?? channel.default_forum_layout,
    default_tag_setting: changes.tagMatch ?? channel.default_tag_setting,
  } as RESTPatchAPIChannelJSONBody;
};

/** Threads that are archived open again when something about them changes. */
export const saveOverview = async (channel: Channel, changes: Partial<OverviewValues>) => {
  const body = toBody(channel, changes);

  if (isThread(channel) && !body.name) {
    const message = intl.string(t.FORM_THREAD_NAME_REQUIRED_ERROR);

    throw new FormError(message, { name: message });
  }

  if (channel.thread_metadata?.archived) {
    await client.threads.setArchived(channel.id, false);
  }

  await untilChange(
    client.stores.channels,
    ({ channels }) => channels[channel.id],
    () => client.channels.update(channel.id, body),
  );
};
