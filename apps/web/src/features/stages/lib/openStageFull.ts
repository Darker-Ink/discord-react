import type { Channel } from '@discord/core';
import { stageModals } from '@/features/stages/modals';
import { client } from '@/shared/lib/client';

/** With video a stage takes fewer people. Returns whether that's why it's full. */
export const openStageFull = ({ id, guild_id: guildId = '' }: Channel) => {
  const people = client.stores.voiceParticipants.getState().participants[guildId]?.[id] ?? [];

  if (!people.some(({ state }) => state.self_video || state.self_stream)) {
    return false;
  }

  void stageModals.stageFull.open();

  return true;
};
