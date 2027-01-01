import { createEventStore } from './createEventStore';

export interface NotesState {
  /** By user id. Empty when there's no note, and missing until it's loaded with `users.loadNote`. */
  notes: Record<string, string>;
}

/** What the user wrote about others. Nobody else sees them. */
export const createNotesStore = createEventStore<NotesState>({
  initialState: { notes: {} },
  handlers: {
    // They may have changed while the client was away.
    READY: () => ({ notes: {} }),

    USER_NOTE_UPDATE: ({ notes }, { id, note }) => ({ notes: { ...notes, [id]: note } }),
    LOGOUT: () => ({ notes: {} }),
  },
});
