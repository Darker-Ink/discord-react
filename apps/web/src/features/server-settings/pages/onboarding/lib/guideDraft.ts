import { MinLength, type Guild, type NewMemberAction, type ResourceChannel } from '@discord/core';
import { canHaveTask } from '@/features/channels/lib/newMemberTasks';
import { client } from '@/shared/lib/client';
import { createDraft } from '@/shared/lib/draft';
import { getChannel } from '@/shared/lib/guildData';
import { getSavedGuide, type SavedGuide } from './savedOnboarding';
import { showGuideSaveError, showInvalidGuide, withErrorWindow } from './saveErrors';

/** New pictures are data URIs until they're saved. */
export type GuideValues = Omit<SavedGuide, 'enabled'>;

export const guideDraft = createDraft<GuideValues>();

export const hasWelcomeMessage = ({ welcome_message: message }: GuideValues) => {
  return message !== null && (message.message !== '' || message.author_ids.length > 0);
};

export const isGuideEmpty = (guide: GuideValues) => {
  return !hasWelcomeMessage(guide) && guide.new_member_actions.length === 0 && guide.resource_channels.length === 0;
};

/** Everyone has to see the channels of the tasks, and there has to be a message. Nothing at all is fine too. */
export const isGuideValid = (guild: Guild, guide: GuideValues) => {
  const { message = '', author_ids: authorIds = [] } = guide.welcome_message ?? {};
  const { permissions = '0' } = guild.roles[guild.id] ?? {};

  return (
    isGuideEmpty(guide) ||
    (message.length >= MinLength.WelcomeMessage &&
      authorIds.length > 0 &&
      guide.new_member_actions.every(({ channel_id: id }) => {
        const channel = getChannel(id);

        return channel !== undefined && canHaveTask(channel, guild.id, permissions);
      }))
  );
};

const isNewPicture = (icon: string | null | undefined): icon is string => Boolean(icon?.startsWith('data:'));

/** Pictures have requests of their own. */
const toSent = <Item extends NewMemberAction | ResourceChannel>(items: Item[], saved: Item[]) => {
  return items
    .filter(({ channel_id: id }) => getChannel(id))
    .map((item) => ({
      ...item,
      emoji: item.emoji ?? {},

      icon: isNewPicture(item.icon)
        ? saved.find(({ channel_id: id }) => id === item.channel_id)?.icon
        : (item.icon ?? undefined),
    })) as Item[];
};

const update = async (guildId: string, values: GuideValues, enabled: boolean) => {
  const saved = getSavedGuide(guildId);
  const { new_member_actions: tasks, resource_channels: resources, welcome_message: message } = values;

  await client.community.updateServerGuide(guildId, {
    guild_id: guildId,
    welcome_message: { author_ids: message?.author_ids ?? [], message: message?.message ?? '' },
    new_member_actions: toSent(tasks, saved.new_member_actions),
    resource_channels: toSent(resources, saved.resource_channels),
    enabled,
  });

  for (const { channel_id: id, icon } of tasks) {
    if (isNewPicture(icon)) {
      await client.community.updateTaskIcon(guildId, id, icon);
    }
  }

  for (const { channel_id: id, icon } of resources) {
    if (isNewPicture(icon)) {
      await client.community.updateResourceIcon(guildId, id, icon);
    }
  }
};

/** Resolves with whether there's nothing left to save. */
export const saveGuide = async (guild: Guild) => {
  const saved = getSavedGuide(guild.id);

  if (!guideDraft.hasChanges(saved)) {
    return true;
  }

  const values = guideDraft.getValues(saved);

  if (saved.enabled && !isGuideValid(guild, values)) {
    showInvalidGuide();

    return false;
  }

  return guideDraft.save(() => withErrorWindow(() => update(guild.id, values, saved.enabled), showGuideSaveError));
};

export const switchGuide = async (guild: Guild, enabled: boolean) => {
  const saved = getSavedGuide(guild.id);

  if (enabled && !isGuideValid(guild, saved)) {
    showInvalidGuide();

    return;
  }

  try {
    await update(guild.id, saved, enabled);
  } catch (error) {
    showGuideSaveError(error);
  }
};
