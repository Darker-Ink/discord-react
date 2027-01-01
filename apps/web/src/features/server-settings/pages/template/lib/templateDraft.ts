import type { APITemplate } from 'discord-api-types/v10';
import { createDraft } from '@/features/server-settings/lib/draft';

export interface TemplateValues {
  name: string;
  description: string;
}

const MIN_NAME_LENGTH = 2;

export const EMPTY_TEMPLATE: TemplateValues = { name: '', description: '' };

export const templateDraft = createDraft<TemplateValues>();

export const toTemplateValues = (template: APITemplate | undefined): TemplateValues => {
  return template ? { name: template.name, description: template.description ?? '' } : EMPTY_TEMPLATE;
};

export const isNameLongEnough = (name: string) => name.trim().length >= MIN_NAME_LENGTH;

export const getTemplateLink = (code: string) => `https://discord.new/${code}`;
