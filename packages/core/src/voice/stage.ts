import { Permissions } from '@core/constants';
import { getChannelPermissions } from '@core/permissions';
import type { Channel, Guild, Member, VoiceState } from '@core/types';
import type { VoiceParticipant } from './participants';

/** What someone has to have in a stage to manage it. */
export const STAGE_MODERATOR_PERMISSIONS =
  Permissions.ManageChannels | Permissions.MuteMembers | Permissions.MoveMembers;

/**
 * - `audience`: only listens
 * - `requested`: raised their hand
 * - `invited`: a moderator let them speak, but they didn't accept yet
 * - `speaker`: is on stage
 */
export type StageState = 'audience' | 'requested' | 'invited' | 'speaker';

export const getStageState = ({ suppress, request_to_speak_timestamp: requestedAt }: VoiceState): StageState => {
  if (suppress) {
    return requestedAt ? 'requested' : 'audience';
  }

  return requestedAt ? 'invited' : 'speaker';
};

export const isStageSpeaker = (state: VoiceState) => getStageState(state) === 'speaker';

export const isStageModerator = (guild: Guild, channel: Channel, member: Member | undefined, userId: string) => {
  const permissions = getChannelPermissions(guild, channel, member, userId);

  return (permissions & STAGE_MODERATOR_PERMISSIONS) === STAGE_MODERATOR_PERMISSIONS;
};

export interface StageGroups {
  speakers: VoiceParticipant[];
  audience: VoiceParticipant[];

  /** People from the audience who raised their hand, the one who waits longest first. */
  requests: VoiceParticipant[];
}

const ROLE_POSITION_WITHOUT_ROLE = 999;

/** The position of the highest role that's shown separately. */
const getHoistPosition = (guild: Guild, member: Member | undefined) => {
  const positions = (member?.roles ?? []).flatMap((id) => (guild.roles[id]?.hoist ? [guild.roles[id].position] : []));

  return positions.length > 0 ? Math.max(...positions) : ROLE_POSITION_WITHOUT_ROLE;
};

const sortStage = (guild: Guild, participants: VoiceParticipant[]) => {
  const getKey = ({ state, member, name }: VoiceParticipant) => [
    Number(state.self_mute),
    Number(!state.self_video),
    getHoistPosition(guild, member),
    state.connected_at ?? 0,
    name.toLowerCase(),
  ];

  const compare = (a: (string | number)[], b: (string | number)[]) => {
    const index = a.findIndex((value, position) => value !== b[position]);

    return index === -1 ? 0 : a[index] < b[index] ? -1 : 1;
  };

  return participants
    .map((participant) => ({ participant, key: getKey(participant) }))
    .sort((a, b) => compare(a.key, b.key))
    .map(({ participant }) => participant);
};

const getRequestTime = ({ state }: VoiceParticipant) => Date.parse(state.request_to_speak_timestamp ?? '');

export const groupStage = (guild: Guild, participants: VoiceParticipant[]): StageGroups => {
  const { speakers = [], audience = [] } = Object.groupBy(sortStage(guild, participants), ({ state }) =>
    isStageSpeaker(state) ? 'speakers' : 'audience',
  );

  return {
    speakers,
    audience,

    requests: audience
      .filter(({ state }) => state.request_to_speak_timestamp)
      .sort((a, b) => getRequestTime(a) - getRequestTime(b)),
  };
};
