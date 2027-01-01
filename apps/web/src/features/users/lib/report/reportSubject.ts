import type { APIApplication, APIGuild } from 'discord-api-types/v10';
import type { APIMessage } from 'discord-mana';
import type { Person } from '@/shared/lib/names';

type GuildSummary = Pick<APIGuild, 'id' | 'name' | 'icon'>;

interface NamedInGuild {
  id: string;
  name: string;
}

/** What's being reported. The name picks the menu. */
export type ReportSubject =
  | {
      name: 'message' | 'first_dm';
      message: APIMessage;

      /** Whether you can delete it for everyone. */
      canDelete?: boolean;
    }
  | { name: 'user'; user: Person; guildId?: string }
  | { name: 'guild' | 'guild_discovery'; guild: GuildSummary }
  | { name: 'guild_scheduled_event'; event: NamedInGuild; guild: GuildSummary }
  | { name: 'stage_channel'; stage: NamedInGuild; channelId: string; guild: GuildSummary }
  | { name: 'voice_call'; channel: NamedInGuild; guild: GuildSummary }
  | {
      name: 'application';
      application: Pick<APIApplication, 'id' | 'name' | 'icon' | 'bot'>;
      guildId?: string;
      channelId?: string;
      entrypoint?: string;
    };

/** The ids that go with the report. */
export const getSubjectIds = (subject: ReportSubject) => {
  if ('message' in subject) {
    return { channel_id: subject.message.channel_id, message_id: subject.message.id };
  }

  if ('user' in subject) {
    return { user_id: subject.user.id, guild_id: subject.guildId };
  }

  if ('event' in subject) {
    return { guild_id: subject.guild.id, guild_scheduled_event_id: subject.event.id };
  }

  if ('stage' in subject) {
    return { channel_id: subject.channelId, guild_id: subject.guild.id, stage_instance_id: subject.stage.id };
  }

  if ('channel' in subject) {
    return { channel_id: subject.channel.id, guild_id: subject.guild.id };
  }

  if ('application' in subject) {
    return {
      application_id: subject.application.id,
      guild_id: subject.guildId,
      channel_id: subject.channelId,
      entrypoint: subject.entrypoint,
    };
  }

  return { guild_id: subject.guild.id };
};

/** They lay out their steps in another way. */
export const isCallReport = ({ name }: ReportSubject) => name === 'voice_call';

/** Who is behind it, when that's a person. */
export const getReportedUser = (subject: ReportSubject): Person | undefined => {
  if ('message' in subject) {
    return subject.message.author;
  }

  return 'user' in subject ? subject.user : undefined;
};
