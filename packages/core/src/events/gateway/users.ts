import type { Presence, Relationship, User } from '@core/types';

export interface UserEvents {
  USER_UPDATE: User;
  PRESENCE_UPDATE: Presence;
  RELATIONSHIP_ADD: Relationship & { user?: User };
  RELATIONSHIP_UPDATE: Partial<Relationship> & Pick<Relationship, 'id'>;
  RELATIONSHIP_REMOVE: Pick<Relationship, 'id'>;
  USER_SETTINGS_PROTO_UPDATE: { settings: { type: number; proto: string }; partial?: boolean };
}
