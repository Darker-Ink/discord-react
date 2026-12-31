import { eventModals } from '@/features/events/modals';
import { client } from '@/shared/lib/client';
import { getGuild, getPerson } from '@/shared/lib/guildData';
import { getEventFormData } from './eventFormData';

export const openEvents = (guildId: string) => {
  const guild = getGuild(guildId);

  if (guild) {
    void eventModals.serverEvents.open({ guild });
  }
};

export const openCreateEvent = (guildId: string) => {
  const guild = getGuild(guildId);

  if (guild) {
    void eventModals.create.open({
      ...getEventFormData(guild),
      creator: getPerson(client.stores.currentUser.getState().user?.id, guildId),
    });
  }
};
