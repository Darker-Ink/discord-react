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

export const toGuildBundle = (raw: RawGuild, mergedMembers: RawMember[] = []): GuildBundle => {
  const members = [...(raw.members ?? []), ...mergedMembers];

  return {
    guild: {
      ...raw.properties,
      joined_at: raw.joined_at,
      member_count: raw.member_count,
      premium_subscription_count: raw.premium_subscription_count ?? raw.properties.premium_subscription_count,
      roles: keyById(raw.roles),
      emojis: raw.emojis,
      stickers: raw.stickers,
    },

    channels: [...raw.channels, ...(raw.threads ?? [])].map((channel) => toChannel(channel, raw.id)),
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
