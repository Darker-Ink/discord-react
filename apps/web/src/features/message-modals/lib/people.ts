import type { MessageReference } from '@discord-react/core';
import { ReactionType, type APIUser, type MessageReaction } from 'discord-mana';
import { client } from '@/shared/lib/client';

const PEOPLE_PER_PAGE = 100;

export interface PeoplePage {
  people: APIUser[];
  hasMore: boolean;
}

const toPage = (people: APIUser[] = []): PeoplePage => ({ people, hasMore: people.length === PEOPLE_PER_PAGE });

export const loadReactionPeople = async (
  message: MessageReference,
  { emoji, type }: MessageReaction,
  after?: string,
) => {
  return toPage(await client.messages.getReactors(message, emoji, PEOPLE_PER_PAGE, type === ReactionType.BURST, after));
};

export const loadPollVoters = async (message: MessageReference, answerId: number, after?: string) => {
  return toPage(await client.messages.getVoters(message, answerId, PEOPLE_PER_PAGE, after));
};
