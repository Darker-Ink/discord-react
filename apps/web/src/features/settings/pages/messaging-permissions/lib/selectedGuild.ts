import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';

/** What's picked instead of a server, for the ones the user joins later too. */
export const ALL_GUILDS = '0';

const store = createStore(() => ({ guildId: ALL_GUILDS }));

/** The server that the switches for direct messages are about. */
export const useSelectedGuildId = () => useStore(store, ({ guildId }) => guildId);

export const getSelectedGuildId = () => store.getState().guildId;

export const selectGuild = (guildId: string) => store.setState({ guildId });
