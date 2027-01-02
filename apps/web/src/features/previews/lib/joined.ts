import { createStore } from 'zustand/vanilla';

/** The server that the user just joined after looking around in it, until they read the greeting. */
export const joinedStore = createStore<{ guildId: string | null }>()(() => ({ guildId: null }));

export const greetIn = (guildId: string) => joinedStore.setState({ guildId });

export const endGreeting = () => joinedStore.setState({ guildId: null });
