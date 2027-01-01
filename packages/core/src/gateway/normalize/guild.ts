import type {
  ActivityInstance,
  Channel,
  Guild,
  Member,
  Presence,
  ScheduledEvent,
  StageInstance,
  User,
} from '@core/types';
import { keyById } from '@core/lib';
import { getUsers, toChannel, toMember, toPresence } from './entities';
import type { RawGuild, RawMember, RawVoiceState } from './rawTypes';

/** A server with everything that came with it. The stores each take their part. */
export interface GuildBundle {
  guild: Guild;

  /** Threads are in here too. */
  channels: Channel[];

  members: Member[];
  presences: Presence[];
  users: User[];
  voiceStates: RawVoiceState[];
  scheduledEvents: ScheduledEvent[];
  stageInstances: StageInstance[];
  activityInstances: ActivityInstance[];

  /** False when some of the threads are missing. They come after subscribing to the server. */
  hasAllThreads: boolean;
}

/** A server with nothing but its id, or one that we'd need an older version of. */
export const isUnavailable = (raw: RawGuild): raw is RawGuild & { properties: undefined } => {
  return raw.unavailable === true || !raw.properties;
};

export const toGuildBundle = (raw: RawGuild, mergedMembers: RawMember[] = []): GuildBundle => {
  const members = [...(raw.members ?? []), ...mergedMembers];
  const { partial_updates: updates } = raw;
  const channels = raw.channels ?? updates?.channels ?? [];

  return {
    guild: {
      ...raw.properties!,
      joined_at: raw.joined_at ?? null,
      member_count: raw.member_count,
      premium_subscription_count: raw.premium_subscription_count ?? raw.properties?.premium_subscription_count,
      roles: keyById(raw.roles ?? updates?.roles ?? []),
      emojis: raw.emojis ?? updates?.emojis ?? [],
      stickers: raw.stickers ?? updates?.stickers ?? [],
    },

    channels: [...channels, ...(raw.threads ?? [])].map((channel) => toChannel(channel, raw.id)),
    members: members.map(toMember),
    presences: (raw.presences ?? []).map((presence) => ({ ...toPresence(presence), guild_id: raw.id })),
    users: getUsers(members),
    voiceStates: raw.voice_states ?? [],
    scheduledEvents: raw.guild_scheduled_events ?? [],
    stageInstances: raw.stage_instances ?? [],
    activityInstances: raw.activity_instances ?? [],
    hasAllThreads: raw.has_threads_subscription === true,
  };
};
