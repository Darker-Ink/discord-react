import type { Guild } from '@discord/core';
import { GuildOnboardingMode } from 'discord-api-types/v10';
import { client } from '@/shared/lib/client';
import { createDraft } from '@/shared/lib/draft';
import { getChannel } from '@/shared/lib/guildData';
import { preparePrompts, questionsDraft, resetQuestions, saveQuestions } from './questionsDraft';
import { getSavedOnboarding } from './savedOnboarding';
import { withErrorWindow } from './saveErrors';

interface ChannelsValues {
  default_channel_ids: string[];
}

export const channelsDraft = createDraft<ChannelsValues>();

const getIds = (guildId: string) => channelsDraft.getValues(getSavedOnboarding(guildId)).default_channel_ids;

/** In one order, so that adding one and taking it away again isn't a change. */
export const toggleDefaultChannel = (guildId: string, channelId: string) => {
  const ids = getIds(guildId);
  const next = ids.includes(channelId) ? ids.filter((id) => id !== channelId) : [...ids, channelId];
  const saved = getSavedOnboarding(guildId).default_channel_ids;
  const isSame = next.length === saved.length && next.every((id) => saved.includes(id));

  channelsDraft.change({ default_channel_ids: isSame ? saved : next });
};

const saveChannels = async (guild: Guild, isAdvanced: boolean) => {
  const saved = getSavedOnboarding(guild.id);

  if (!channelsDraft.hasChanges(saved)) {
    return true;
  }

  const withPrompts = isAdvanced && questionsDraft.hasChanges(saved);
  const prompts = withPrompts ? preparePrompts(guild, { allowsDefault: true }) : undefined;

  if (prompts === null) {
    return false;
  }

  const ids = getIds(guild.id).filter((id) => getChannel(id));

  const isSaved = await channelsDraft.save(() => {
    return withErrorWindow(() => {
      return client.community.updateOnboarding(guild.id, {
        default_channel_ids: ids,
        ...(prompts && { prompts }),
      });
    });
  });

  if (isSaved && withPrompts) {
    resetQuestions();
  }

  return isSaved;
};

/** In the advanced mode, the questions before joining are on the same page. Resolves with whether all of it is saved. */
export const saveDefaultChannels = async (guild: Guild) => {
  const isAdvanced = getSavedOnboarding(guild.id).mode === GuildOnboardingMode.OnboardingAdvanced;

  return (await saveChannels(guild, isAdvanced)) && (!isAdvanced || saveQuestions(guild, { allowsDefault: true }));
};

export const resetDefaultChannels = () => {
  channelsDraft.reset();
  resetQuestions();
};
