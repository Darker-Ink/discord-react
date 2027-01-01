import type { StoreApi } from 'zustand/vanilla';
import { ReadStateType, RelationshipType } from '@core/constants';
import type { AppDispatcher } from '@core/events';
import { isEqual, isNewer, getSnowflakeAt } from '@core/lib';
import type { FeatureReadState, GatewayReadState, Guild, Relationship, ScheduledEvent } from '@core/types';
import { createEventStore } from './createEventStore';
import type { CurrentUserState } from './currentUser';
import type { GuildsState } from './guilds';
import type { ScheduledEventsState } from './scheduledEvents';

export interface FeatureReadStatesState {
  /** By `ReadStateType`, then the id of the server, or of the user for what isn't part of a server. */
  features: Record<number, Record<string, FeatureReadState>>;
}

interface UsedStores {
  currentUser: StoreApi<CurrentUserState>;
  guilds: StoreApi<GuildsState>;
  scheduledEvents: StoreApi<ScheduledEventsState>;
}

const { GuildEvent, GuildOnboardingQuestion, NotificationCenter } = ReadStateType;

const NO_READ_STATE: FeatureReadState = { latestId: null, lastReadId: null, badgeCount: 0 };

const set = (
  state: FeatureReadStatesState,
  type: number,
  id: string,
  changes: Partial<FeatureReadState>,
): FeatureReadStatesState => {
  const known = state.features[type]?.[id];
  const next = { ...(known ?? NO_READ_STATE), ...changes };

  return isEqual(known, next)
    ? state
    : { features: { ...state.features, [type]: { ...state.features[type], [id]: next } } };
};

const isForFeature = ({ read_state_type: type = ReadStateType.Channel }: GatewayReadState) => {
  return type !== ReadStateType.Channel;
};

const findNewest = (ids: string[]) => {
  return ids.reduce<string | null>((newest, id) => (isNewer(id, newest) ? id : newest), null);
};

/** Read states of everything except channels. */
export const createFeatureReadStatesStore = (
  dispatcher: AppDispatcher,
  { currentUser, guilds, scheduledEvents }: UsedStores,
) => {
  const getViewerId = () => currentUser.getState().user?.id ?? '';

  const get = (state: FeatureReadStatesState, type: number, id: string) => state.features[type]?.[id] ?? NO_READ_STATE;

  const markRead = (state: FeatureReadStatesState, type: number, id: string, entityId: string) => {
    return set(state, type, id, { lastReadId: entityId, badgeCount: 0 });
  };

  const countEvents = (state: FeatureReadStatesState, guildId: string) => {
    const guild = guilds.getState().guilds[guildId];
    const events = Object.values(scheduledEvents.getState().scheduledEvents);
    const ids = events.filter(({ guild_id: id }) => id === guildId).map(({ id }) => id);
    const { lastReadId } = get(state, GuildEvent, guildId);
    const readUntil = lastReadId ?? getSnowflakeAt(Date.parse(guild?.joined_at ?? '') || Date.now());

    return set(state, GuildEvent, guildId, {
      latestId: findNewest(ids),
      badgeCount: ids.filter((id) => isNewer(id, readUntil)).length,
    });
  };

  const addGuild = (state: FeatureReadStatesState, guild: Guild) => {
    return countEvents(
      set(state, GuildOnboardingQuestion, guild.id, { latestId: guild.latest_onboarding_question_id ?? null }),
      guild.id,
    );
  };

  /** Friend requests are in the notification center, but they have no id. */
  const addRequest = (state: FeatureReadStatesState, { since }: Partial<Relationship>, change: number) => {
    const id = since ? getSnowflakeAt(Date.parse(since)) : null;
    const known = get(state, NotificationCenter, getViewerId());

    return isNewer(id, known.lastReadId)
      ? set(state, NotificationCenter, getViewerId(), {
          latestId: isNewer(id, known.latestId) ? id : known.latestId,
          badgeCount: Math.max(known.badgeCount + change, 0),
        })
      : state;
  };

  const onEventEnd = (state: FeatureReadStatesState, { guild_id: guildId }: Pick<ScheduledEvent, 'guild_id'>) => {
    return countEvents(state, guildId);
  };

  return createEventStore<FeatureReadStatesState>({
    initialState: { features: {} },
    handlers: {
      READY: (_state, { readStates, guilds: bundles, relationships }) => {
        const saved = readStates.filter(isForFeature).reduce<FeatureReadStatesState>(
          (state, raw) =>
            set(state, raw.read_state_type!, raw.id, {
              lastReadId: raw.last_acked_id ?? null,
              badgeCount: raw.badge_count ?? 0,
            }),
          { features: {} },
        );

        const withGuilds = bundles.reduce((state, { guild }) => addGuild(state, guild), saved);
        const requests = relationships.filter(({ type }) => type === RelationshipType.IncomingRequest);

        return requests.reduce((state, request) => addRequest(state, request, 1), withGuilds);
      },

      GUILD_CREATE: (state, { guild }) => addGuild(state, guild),

      GUILD_UPDATE: (state, guild) => {
        const { latest_onboarding_question_id: latestId } = guild as Partial<Guild>;

        return latestId ? set(state, GuildOnboardingQuestion, guild.id, { latestId }) : state;
      },

      GUILD_SCHEDULED_EVENT_CREATE: (state, { id, guild_id: guildId, creator_id: creatorId }) => {
        return countEvents(creatorId === getViewerId() ? markRead(state, GuildEvent, guildId, id) : state, guildId);
      },

      GUILD_SCHEDULED_EVENT_UPDATE: onEventEnd,
      GUILD_SCHEDULED_EVENT_DELETE: onEventEnd,

      RELATIONSHIP_ADD: (state, relationship) => {
        switch (relationship.type) {
          case RelationshipType.IncomingRequest:
            return addRequest(state, relationship, 1);

          case RelationshipType.Friend:
            return addRequest(state, relationship, -1);

          default:
            return state;
        }
      },

      RELATIONSHIP_REMOVE: (state, relationship) => {
        return relationship.type === RelationshipType.IncomingRequest ? addRequest(state, relationship, -1) : state;
      },

      GUILD_FEATURE_ACK: (state, { resource_id: id, ack_type: type, entity_id: entityId }) => {
        return markRead(state, type, id, entityId);
      },

      USER_NON_CHANNEL_ACK: (state, { ack_type: type, entity_id: entityId }) => {
        return markRead(state, type, getViewerId(), entityId);
      },

      LOGOUT: () => ({ features: {} }),
    },
  })(dispatcher);
};
