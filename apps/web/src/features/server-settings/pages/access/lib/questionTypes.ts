import { t } from '@discord/i18n';
import { BookCheckIcon, ChannelListIcon, ListBulletsIcon } from 'discord-mana';
import { ShortAnswerIcon } from '@/features/server-settings/pages/access/components/ShortAnswerIcon';

/** In the order of the menu. */
export const QUESTION_TYPES = {
  TEXT_INPUT: { label: t.MEMBER_VERIFICATION_FORM_ITEM_TEXT_INPUT, icon: ShortAnswerIcon },
  PARAGRAPH: { label: t.MEMBER_VERIFICATION_FORM_ITEM_PARAGRAPH, icon: ChannelListIcon },
  MULTIPLE_CHOICE: { label: t.MEMBER_VERIFICATION_FORM_ITEM_MULTIPLE_CHOICE, icon: ListBulletsIcon },
  TERMS: { label: t.MEMBER_VERIFICATION_FORM_ITEM_RULES, icon: BookCheckIcon },
};

export type QuestionType = keyof typeof QUESTION_TYPES;
