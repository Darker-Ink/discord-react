import { keyById, type Channel } from '@discord/core';
import { OverwriteType, type APIOverwrite } from 'discord-api-types/v10';
import { createStore } from 'zustand/vanilla';
import { createDraft } from '@/shared/lib/draft';

/** By the id of the role or member. */
export type Overwrites = Record<string, APIOverwrite>;

export const overwritesDraft = createDraft<Overwrites>();

/** The one whose permissions show. */
export const selectedOverwriteStore = createStore<{ id: string | null }>(() => ({ id: null }));

export const selectOverwrite = (id: string) => selectedOverwriteStore.setState({ id });

export const resetPermissions = () => {
  overwritesDraft.reset();
  selectedOverwriteStore.setState({ id: null });
};

/** @everyone is always there, with the server's id. */
export const getOverwrites = ({
  guild_id: guildId = '',
  permission_overwrites: overwrites = [],
}: Channel): Overwrites => ({
  [guildId]: { id: guildId, type: OverwriteType.Role, allow: '0', deny: '0' },
  ...keyById(overwrites),
});
