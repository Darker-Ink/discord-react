import { closeAllModals } from 'discord-mana';
import { client } from '@/shared/lib/client';
import { getGuild } from '@/shared/lib/guildData';
import { waitForState } from '@/shared/lib/waitForState';
import { hasCompletedOnboarding } from './onboardingMember';
import { openOnboarding } from './onboardingPage';

/**
 * - `notNeeded`: the server asks nothing
 * - `completed`: the user answered the questions
 * - `left`: the user isn't in the server anymore
 */
type OnboardingResult = 'notNeeded' | 'completed' | 'left';

const { currentUser, guilds, members, onboarding } = client.stores;

const running = new Map<string, Promise<OnboardingResult>>();

const isCompleted = (guildId: string) => {
  const userId = currentUser.getState().user?.id ?? '';

  return hasCompletedOnboarding(members.getState().members[guildId]?.[userId]);
};

const waitUntilLeft = (guildId: string) => waitForState(guilds, (state) => !(guildId in state.guilds));

const run = async (guildId: string, isRetry: boolean): Promise<OnboardingResult> => {
  await client.onboarding.startIfNeeded(guildId, { isRetry });

  if (onboarding.getState().onboarding[guildId]?.status !== 'ready') {
    return 'notNeeded';
  }

  openOnboarding(guildId);

  // Discord marks the member once it has the answers.
  await Promise.race([waitForState(members, () => isCompleted(guildId)), waitUntilLeft(guildId)]);

  if (!getGuild(guildId)) {
    return 'left';
  }

  client.onboarding.finish(guildId);

  return 'completed';
};

export const isOnboardingMember = (guildId: string) => running.has(guildId);

/** Takes the user through the questions for new members. It's done when they are, or right away without questions. */
export const onboardMember = (guildId: string, { isRetry = false } = {}) => {
  const current =
    running.get(guildId) ??
    run(guildId, isRetry).finally(() => {
      running.delete(guildId);
    });

  running.set(guildId, current);

  return current;
};

/** For someone who just joined. The server may still be on its way. */
export const onboardNewMember = async (guildId: string) => {
  closeAllModals();
  await waitForState(guilds, (state) => guildId in state.guilds);

  return onboardMember(guildId);
};
