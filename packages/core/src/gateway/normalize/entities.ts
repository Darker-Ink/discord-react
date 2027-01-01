import { sortRecipients } from '@core/lib';
import type { GuildSettings, Member, Presence, User, VoiceState } from '@core/types';
import type { ArrivedChannel, RawChannel, RawGuildSettings, RawMember, RawPresence, RawVoiceState } from './rawTypes';

/** The people of a DM are kept as ids, their users go to the users store. */
export const toChannel = ({ recipients, ...channel }: RawChannel, guildId?: string): ArrivedChannel => {
  const recipientIds = recipients?.map(({ id }) => id) ?? channel.recipient_ids;

  return {
    ...channel,
    ...(guildId && { guild_id: guildId }),
    ...(recipientIds && { recipient_ids: sortRecipients(recipientIds, channel.id) }),
  };
};

export const toMember = ({ user, ...member }: RawMember): Member => ({
  ...member,
  ...(member.nick === '' && { nick: null }),
  user_id: member.user_id ?? user?.id ?? '',
});

export const toPresence = ({ user_id: userId, ...presence }: RawPresence): Presence => ({
  ...presence,
  user: presence.user ?? { id: userId ?? '' },
});

export const getUsers = (items: { user?: User; recipients?: User[] }[]) => {
  return items.flatMap(({ user, recipients = [] }) => (user ? [user, ...recipients] : recipients));
};

/** Null for someone who left. */
export const toVoiceState = (raw: RawVoiceState, guildId: string | null): VoiceState | null => {
  const { member: _member, channel_id: channelId, ...state } = raw;

  return channelId === null
    ? null
    : {
        ...state,
        channel_id: channelId,
        guild_id: guildId ?? undefined,
        session_id: state.session_id ?? '',
        deaf: state.deaf ?? false,
        mute: state.mute ?? false,
        self_deaf: state.self_deaf ?? false,
        self_mute: state.self_mute ?? false,
        self_stream: state.self_stream ?? false,
        self_video: state.self_video ?? false,
        suppress: state.suppress ?? false,
        request_to_speak_timestamp: state.request_to_speak_timestamp ?? null,
      };
};

export const toGuildSettings = ({
  channel_overrides: overrides = [],
  ...settings
}: RawGuildSettings): GuildSettings => ({
  ...settings,
  channel_overrides: Array.isArray(overrides)
    ? Object.fromEntries(overrides.map((override) => [override.channel_id, override]))
    : overrides,
});
