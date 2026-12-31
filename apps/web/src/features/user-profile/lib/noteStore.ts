import { APIError, omit } from '@discord-react/core';
import { createStore } from 'zustand/vanilla';
import { client } from '@/shared/lib/client';

/** What the user wrote about others, by their id. Empty when there's no note, missing until it's loaded. */
export const noteStore = createStore<Record<string, string>>()(() => ({}));

client.subscribe('LOGOUT', () => noteStore.setState({}, true));

const setNote = (userId: string, note: string) => noteStore.setState({ [userId]: note });

export const loadNote = async (userId: string) => {
  if (userId in noteStore.getState()) {
    return;
  }

  try {
    const { note } = await client.rest.get<{ note: string }>(`/users/@me/notes/${userId}`);

    setNote(userId, note);
  } catch (error) {
    if (error instanceof APIError && error.status === 404) {
      setNote(userId, '');
    }
  }
};

export const saveNote = async (userId: string, note: string) => {
  const previous = noteStore.getState();

  setNote(userId, note);

  try {
    await client.rest.put(`/users/@me/notes/${userId}`, { body: { note } });
  } catch {
    noteStore.setState(userId in previous ? { [userId]: previous[userId] } : omit(noteStore.getState(), userId), true);
  }
};
