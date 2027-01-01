import { omit, updateKey } from '@core/lib';
import type { CallPayload } from '@core/events';
import { createEventStore } from './createEventStore';

/** A call in a DM or a group. Who is in it is in the `voiceStates` store. */
export interface Call {
  channelId: string;

  /** The message in the chat about the call. */
  messageId: string;

  region: string | null;

  /** Someone moved the call there. Before that, Discord chose it. */
  isRegionChosen: boolean;

  /** Ids of people whose client is ringing. */
  ringing: string[];

  /** Who called each of them, by the id of the one who's called. */
  callers: Record<string, string>;

  /** The call's server is down. */
  isUnavailable: boolean;
}

export interface CallsState {
  /** By channel id. */
  calls: Record<string, Call>;
}

const toCall = ({
  channel_id: channelId,
  message_id: messageId,
  region,
  ongoing_rings: callers = {},
}: CallPayload): Call => ({
  channelId,
  messageId,
  region: region ?? null,
  isRegionChosen: false,
  ringing: Object.keys(callers),
  callers,
  isUnavailable: false,
});

const setCall = ({ calls }: CallsState, payload: CallPayload) => {
  return { calls: { ...calls, [payload.channel_id]: toCall(payload) } };
};

const updateCall = (state: CallsState, payload: CallPayload) => {
  const known = state.calls[payload.channel_id];
  const call = toCall(payload);
  const isRegionChosen = known !== undefined && (known.isRegionChosen || known.region !== call.region);

  return { calls: { ...state.calls, [call.channelId]: { ...call, isRegionChosen } } };
};

export const createCallsStore = createEventStore<CallsState>({
  initialState: { calls: {} },
  handlers: {
    // The ones that are still going come again after `Opcode.CallConnect`.
    READY: () => ({ calls: {} }),

    CALL_CREATE: setCall,
    CALL_UPDATE: updateCall,

    CALL_DELETE: ({ calls }, { channel_id: id, unavailable: isUnavailable }) => ({
      calls: isUnavailable ? updateKey(calls, id, (call) => ({ ...call, isUnavailable })) : omit(calls, id),
    }),

    CHANNEL_DELETE: ({ calls }, { id }) => ({ calls: id in calls ? omit(calls, id) : calls }),
    LOGOUT: () => ({ calls: {} }),
  },
});
