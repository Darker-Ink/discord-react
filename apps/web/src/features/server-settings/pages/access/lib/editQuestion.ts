import { guildModals } from '@/features/guilds';
import type { VerificationField } from '@/features/guilds/lib/verificationForm';
import { serverSettingsModals } from '@/features/server-settings/modals';
import type { QuestionType } from './questionTypes';

type OnSave = (question: VerificationField) => void;

export const openNewQuestion = (type: QuestionType, onSave: OnSave) => {
  switch (type) {
    case 'TERMS':
      guildModals.serverRules.open({ onSave });
      break;

    case 'MULTIPLE_CHOICE':
      serverSettingsModals.choiceQuestion.open({ onSave });
      break;

    default:
      serverSettingsModals.textQuestion.open({ type, onSave });
  }
};

export const openQuestion = (question: VerificationField, onSave: OnSave) => {
  switch (question.field_type) {
    case 'TERMS':
      guildModals.serverRules.open({ field: question, onSave });
      break;

    case 'MULTIPLE_CHOICE':
      serverSettingsModals.choiceQuestion.open({ question, onSave });
      break;

    default:
      serverSettingsModals.textQuestion.open({ type: question.field_type, question, onSave });
  }
};
