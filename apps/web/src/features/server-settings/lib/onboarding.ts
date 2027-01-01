import { intl, t } from '@discord-react/intl';
import type { APIPartialEmoji } from 'discord-api-types/v10';

export interface OnboardingAnswer {
  id: string;
  title: string;
  description: string | null;
  channel_ids: string[];
  role_ids: string[];
  emoji: APIPartialEmoji | null;
}

export interface OnboardingQuestion {
  id: string;
  title: string;
  single_select: boolean;
  options: OnboardingAnswer[];
}

/** Why an answer can't give these channels and roles, if it can't. */
export const getAnswerError = (
  { channel_ids, role_ids }: Pick<OnboardingAnswer, 'channel_ids' | 'role_ids'>,
  question: OnboardingQuestion,
  allQuestions: OnboardingQuestion[],
) => {
  if (channel_ids.length === 0 && role_ids.length === 0) {
    return intl.string(t.ONBOARDING_PROMPT_OPTION_ROLES_REQUIRED);
  }

  const otherRoleIds = allQuestions
    .filter(({ id }) => id !== question.id)
    .flatMap(({ options }) => options.flatMap((option) => option.role_ids));

  if (question.single_select && role_ids.some((id) => otherRoleIds.includes(id))) {
    return intl.string(t.ONBOARDING_PROMPT_SINGLE_SELECT_UNIQUE_ROLES);
  }
};
