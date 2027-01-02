import { APIError, ErrorCode } from '@discord/core';
import { guildModals } from '@/features/guilds/modals';
import { client } from '@/shared/lib/client';

/** Lets someone who applied into the server, or not. Throws when it doesn't work. */
export const answerApplication = async (...args: Parameters<typeof client.applicants.answer>) => {
  try {
    await client.applicants.answer(...args);
  } catch (error) {
    if (error instanceof APIError && error.code === ErrorCode.ApplicantNotEligible) {
      void guildModals.applicantNotEligible.open();
    }

    throw error;
  }
};
