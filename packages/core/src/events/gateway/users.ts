import type { RawPresence } from '@core/gateway/normalize';
import type { Presence, Relationship, Session, User } from '@core/types';

export interface UserEvents {
  USER_UPDATE: User;
  PRESENCE_UPDATE: Presence;

  /** All friends who are online. */
  PRESENCES_REPLACE: RawPresence[];

  SESSIONS_REPLACE: Session[];
  RELATIONSHIP_ADD: Relationship & { user?: User };
  RELATIONSHIP_UPDATE: Partial<Relationship> & Pick<Relationship, 'id'>;
  RELATIONSHIP_REMOVE: Pick<Relationship, 'id'>;
  USER_NOTE_UPDATE: { id: string; note: string };
  USER_SETTINGS_PROTO_UPDATE: { settings: { type: number; proto: string }; partial?: boolean };
}
