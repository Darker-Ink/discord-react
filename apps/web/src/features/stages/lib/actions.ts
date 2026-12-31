import { StageInstancePrivacyLevel, type APIOverwrite } from 'discord-api-types/v10';
import { setPermissionOverwrite } from '@/features/channels/lib/actions';
import { createStageModeratorOverwrites, findOverwrite } from '@/features/channels/lib/permissions';
import type { MemberOrRole } from '@/shared/components/MemberRolePicker';
import type { ChannelSummary } from '@/shared/lib/channels';
import { request } from '@/shared/lib/request';

interface NewStage {
  channelId: string;
  topic: string;
  notifyEveryone: boolean;

  /** The event that starts with it. */
  eventId?: string;
}

export const startStage = ({ channelId, topic, notifyEveryone, eventId }: NewStage) => {
  return request('POST', '/stage-instances', {
    body: {
      channel_id: channelId,
      topic,
      privacy_level: StageInstancePrivacyLevel.GuildOnly,
      guild_scheduled_event_id: eventId,
      send_start_notification: notifyEveryone,
    },
  });
};

export const updateStageTopic = (channelId: string, topic: string) => {
  return request('PATCH', `/stage-instances/${channelId}`, {
    body: { topic, privacy_level: StageInstancePrivacyLevel.GuildOnly },
  });
};

export const endStage = (channelId: string) => request('DELETE', `/stage-instances/${channelId}`);

/** Answers an invite to speak. */
export const answerSpeakInvite = (channel: ChannelSummary, isAccepted: boolean) => {
  return request('PATCH', `/guilds/${channel.guild_id}/voice-states/@me`, {
    body: { suppress: !isAccepted, request_to_speak_timestamp: null, channel_id: channel.id },
  });
};

/** Keeps what they could and couldn't do already. */
const addToOverwrite = (added: APIOverwrite, existing: APIOverwrite | undefined): APIOverwrite => ({
  ...added,
  allow: String(BigInt(existing?.allow ?? 0) | BigInt(added.allow)),
  deny: String(BigInt(existing?.deny ?? 0) & ~BigInt(added.allow)),
});

export const addStageModerators = async (channel: ChannelSummary, moderators: MemberOrRole[]) => {
  for (const overwrite of createStageModeratorOverwrites(moderators)) {
    await setPermissionOverwrite(channel.id, addToOverwrite(overwrite, findOverwrite(channel, overwrite.id)));
  }
};
