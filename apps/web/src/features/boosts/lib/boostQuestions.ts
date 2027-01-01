import { HelpArticle } from '@discord/core';
import { intl, t } from '@discord/i18n';
import type { ReactNode } from 'react';
import { helpArticle } from '@/shared/lib/helpArticle';

interface Question {
  question: string;
  answer: ReactNode;
}

/** What people ask about boosts, with the answers. */
export const getBoostQuestions = (): Question[] => [
  {
    question: intl.string(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_FAQ_QUESTION_1),
    answer: intl.string(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_FAQ_ANSWER_1),
  },
  {
    question: intl.string(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_FAQ_QUESTION_2),

    answer: intl.format(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_FAQ_ANSWER_2, {
      helpCenterUrl: helpArticle(HelpArticle.ServerBoosts),
    }),
  },
  {
    question: intl.string(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_FAQ_QUESTION_3),
    answer: intl.string(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_FAQ_ANSWER_3),
  },
  {
    question: intl.string(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_FAQ_QUESTION_4),
    answer: intl.string(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_FAQ_ANSWER_4),
  },
  {
    question: intl.string(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_FAQ_QUESTION_5),
    answer: intl.string(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_FAQ_ANSWER_5),
  },
  {
    question: intl.string(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_FAQ_QUESTION_6),
    answer: intl.string(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_FAQ_ANSWER_6),
  },
  {
    question: intl.string(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_FAQ_QUESTION_7),
    answer: intl.string(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_FAQ_ANSWER_7),
  },
  {
    question: intl.string(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_FAQ_QUESTION_8),
    answer: intl.string(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_FAQ_ANSWER_8),
  },
  {
    question: intl.string(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_FAQ_QUESTION_9),
    answer: intl.string(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_FAQ_ANSWER_9),
  },
];
