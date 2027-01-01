import { t } from '@discord/i18n';

/** Ideas for an empty bio. */
const PROMPTS = [
  t.USER_PROFILE_BIO_PROMPT_1,
  t.USER_PROFILE_BIO_PROMPT_2,
  t.USER_PROFILE_BIO_PROMPT_3,
  t.USER_PROFILE_BIO_PROMPT_4,
  t.USER_PROFILE_BIO_PROMPT_5,
  t.USER_PROFILE_BIO_PROMPT_6,
  t.USER_PROFILE_BIO_PROMPT_7,
  t.USER_PROFILE_BIO_PROMPT_8,
  t.USER_PROFILE_BIO_PROMPT_9,
  t.USER_PROFILE_BIO_PROMPT_10,
];

export const pickBioPrompt = () => PROMPTS[Math.floor(Math.random() * PROMPTS.length)];
