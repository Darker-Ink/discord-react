import { ME, Routes, StagePrivacyLevel } from '@core/constants';
import type { StageInstance } from '@core/types';
import type { ActionContext } from './context';

export interface StageOptions {
  topic: string;
  privacyLevel?: StagePrivacyLevel;

  /** Mentions everyone. Needs the permission for that. */
  notifyEveryone?: boolean;

  /** The scheduled event that this is the start of. */
  eventId?: string;
}

export const createStageActions = ({ rest }: ActionContext) => {
  /** `userId` can be `ME`. */
  const updateVoiceState = (guildId: string, userId: string, body: object) => {
    return rest.patch(Routes.guilds.voiceState(guildId, userId), { body });
  };

  return {
    /** Makes a stage live. */
    start: (channelId: string, { topic, privacyLevel, notifyEveryone, eventId }: StageOptions) => {
      return rest.post<StageInstance>(Routes.stages.all, {
        body: {
          channel_id: channelId,
          topic,
          privacy_level: privacyLevel ?? StagePrivacyLevel.GuildOnly,
          guild_scheduled_event_id: eventId,
          send_start_notification: notifyEveryone,
        },
      });
    },

    update: (channelId: string, topic: string, privacyLevel: StagePrivacyLevel = StagePrivacyLevel.GuildOnly) => {
      return rest.patch<StageInstance>(Routes.stages.root(channelId), {
        body: { topic, privacy_level: privacyLevel },
      });
    },

    end: (channelId: string) => rest.delete(Routes.stages.root(channelId)),

    setHandRaised: (guildId: string, channelId: string, isRaised: boolean) => {
      return updateVoiceState(guildId, ME, {
        request_to_speak_timestamp: isRaised ? new Date().toISOString() : null,
        channel_id: channelId,
      });
    },

    /** Goes on stage, as a moderator or after being invited. `silent` is for the one who just started the stage. */
    speak: (guildId: string, channelId: string, { silent }: { silent?: true } = {}) => {
      return updateVoiceState(guildId, ME, {
        suppress: false,
        request_to_speak_timestamp: null,
        channel_id: channelId,
        silent,
      });
    },

    /** Declines an invite to speak. */
    declineInvite: (guildId: string, channelId: string) => {
      return updateVoiceState(guildId, ME, {
        suppress: true,
        request_to_speak_timestamp: null,
        channel_id: channelId,
      });
    },

    moveToAudience: (guildId: string, channelId: string) => {
      return updateVoiceState(guildId, ME, {
        suppress: true,
        channel_id: channelId,
        self_video: false,
        self_stream: false,
      });
    },

    /** Asks someone from the audience to speak. They have to accept. */
    inviteToSpeak: (guildId: string, channelId: string, userId: string) => {
      return updateVoiceState(guildId, userId, {
        suppress: false,
        request_to_speak_timestamp: new Date().toISOString(),
        channel_id: channelId,
      });
    },

    /** Moves someone to the audience, or on stage when they asked for it. */
    setSuppressed: (guildId: string, channelId: string, userId: string, suppress: boolean) => {
      return updateVoiceState(guildId, userId, { suppress, channel_id: channelId });
    },
  };
};
