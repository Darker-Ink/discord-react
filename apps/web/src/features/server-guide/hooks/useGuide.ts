import type { NewMemberAction, ResourceChannel } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';

const NO_TASKS: NewMemberAction[] = [];
const NO_RESOURCES: ResourceChannel[] = [];

/** Channels can be deleted while they're still in the guide. */
const useKnownChannels = <Item extends { channel_id: string }>(items: Item[]) => {
  return useClientStore('channels', ({ channels }) => items.filter(({ channel_id: id }) => id in channels));
};

/** What's in the server guide. It's empty until it's loaded. */
export const useGuide = (guildId: string) => {
  const guide = useClientStore('onboarding', ({ welcomes }) => welcomes[guildId]?.value);

  return {
    isLoaded: guide !== undefined,
    welcomeMessage: guide?.welcome_message,
    tasks: useKnownChannels(guide?.new_member_actions ?? NO_TASKS),
    resources: useKnownChannels(guide?.resource_channels ?? NO_RESOURCES),
  };
};
