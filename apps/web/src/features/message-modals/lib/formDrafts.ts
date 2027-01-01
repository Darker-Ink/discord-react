import type { InteractionModalDraft } from 'discord-mana';
import { client } from '@/shared/lib/client';

/** What was filled into the forms of apps that were closed without sending, by their `custom_id`. */
const drafts = new Map<string, InteractionModalDraft>();

client.subscribe('LOGOUT', () => drafts.clear());

export const getFormDraft = (customId: string) => drafts.get(customId);

export const saveFormDraft = (customId: string, draft: InteractionModalDraft) => void drafts.set(customId, draft);

export const removeFormDraft = (customId: string) => void drafts.delete(customId);
