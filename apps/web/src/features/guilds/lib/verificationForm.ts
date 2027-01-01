import { intl, t } from '@discord-react/intl';

export interface TermsField {
  field_type: 'TERMS';
  label: string;
  required: boolean;
  values: string[];
  response?: boolean;
}

export interface TextField {
  field_type: 'TEXT_INPUT' | 'PARAGRAPH';
  label: string;
  required: boolean;
  placeholder?: string | null;
  response?: string;
}

export interface ChoiceField {
  field_type: 'MULTIPLE_CHOICE';
  label: string;
  required: boolean;
  choices: string[];

  /** The index of the choice. */
  response?: number;
}

export type VerificationField = TermsField | TextField | ChoiceField;

/** What a server asks before someone can join or talk. */
export interface VerificationForm {
  version: string;
  form_fields: VerificationField[];
}

export const isAnswered = ({ required, response }: VerificationField) => {
  if (!required) {
    return true;
  }

  return typeof response === 'string' ? response.trim() !== '' : typeof response === 'number' || response === true;
};

/** With only rules to agree to, nobody has to review the answers. */
export const hasQuestions = ({ form_fields }: VerificationForm) => {
  return form_fields.some(({ field_type }) => field_type !== 'TERMS');
};

export const createRulesField = (rules: string[]): TermsField => ({
  field_type: 'TERMS',
  label: intl.string(t.MEMBER_VERIFICATION_FORM_RULES_LABEL),
  values: rules,
  required: true,
});
