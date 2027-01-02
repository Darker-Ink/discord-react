import { MessageType } from '@core/constants';
import { isNewer } from '@core/lib';
import type { Message } from '@core/types';
import { createEventStore } from './createEventStore';

export interface RaidAlertsState {
  /** The newest message from AutoMod about a raid, by channel id. */
  messageIds: Record<string, string>;
}

type AlertMessage = Pick<Message, 'id' | 'type' | 'embeds'>;

/** Alerts from before AutoMod had other notifications don't say what they are. */
const isRaidAlert = ({ type, embeds }: AlertMessage) => {
  return (
    type === MessageType.AutoModerationAction &&
    embeds.some((embed) => {
      const kind = embed.fields?.find(({ name }) => name === 'notification_type')?.value ?? 'raid';

      return String(embed.type) === 'auto_moderation_notification' && kind === 'raid';
    })
  );
};

const addAlerts = (state: RaidAlertsState, channelId: string, messages: AlertMessage[]) => {
  const current: string | undefined = state.messageIds[channelId];

  const newest = messages
    .filter(isRaidAlert)
    .reduce<string | undefined>((known, { id }) => (isNewer(id, known) ? id : known), current);

  return newest && newest !== current ? { messageIds: { ...state.messageIds, [channelId]: newest } } : state;
};

/** Which message to answer when a moderator says from elsewhere that a raid is over. */
export const createRaidAlertsStore = createEventStore<RaidAlertsState>({
  initialState: { messageIds: {} },
  handlers: {
    MESSAGE_CREATE: (state, message) => addAlerts(state, message.channel_id, [message]),
    MESSAGES_LOADED: (state, { channelId, messages }) => addAlerts(state, channelId, messages),
    LOGOUT: () => ({ messageIds: {} }),
  },
});
