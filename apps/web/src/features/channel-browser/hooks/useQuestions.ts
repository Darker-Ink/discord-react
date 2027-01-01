import { ReadStateType } from '@discord/core';
import { useEffect } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useGuild } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';

/** The server's questions. They count as seen once the user leaves the page. */
export const useQuestions = (guildId: string) => {
  const onboarding = useClientStore('onboarding', (state) => state.onboarding[guildId]);
  const latestId = useGuild(guildId)?.latest_onboarding_question_id;

  useEffect(() => {
    const { lastReadId } =
      client.stores.featureReadStates.getState().features[ReadStateType.GuildOnboardingQuestion]?.[guildId] ?? {};

    void client.onboarding
      .load(guildId, { force: Boolean(latestId) && latestId !== lastReadId })
      .catch(() => undefined);
  }, [guildId, latestId]);

  useEffect(
    () => () => {
      void client.readStates.markQuestionsRead(guildId);
      void client.onboarding.save(guildId).catch(() => undefined);
    },
    [guildId],
  );

  return onboarding?.value;
};
