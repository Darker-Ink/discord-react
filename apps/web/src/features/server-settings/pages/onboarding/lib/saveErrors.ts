import { APIError, getErrorMessage } from '@discord/core';
import { intl, t } from '@discord/i18n';
import type { ReactNode } from 'react';
import { defineAlert } from '@/features/modals';

const saveFailed = defineAlert(({ reason }: { reason?: string | null }) => ({
  title: intl.string(t.ONBOARDING_PROMPT_SAVE_FAILED),
  subtitle: reason,
}));

const guideSaveFailed = defineAlert(({ reason }: { reason: ReactNode }) => ({
  title: intl.string(t.GUILD_SETTINGS_ONBOARDING_HOME_SAVE_FAILED),
  subtitle: reason,
}));

const describe = (error: unknown) => {
  const [field, message] = (error instanceof APIError && Object.entries(error.fields)[0]) || [];

  return field ? `${field}: ${message}` : getErrorMessage(error);
};

/** Says it in a window, because the page may be gone by then. */
export const showSaveError = (error: unknown) => {
  void saveFailed.open({ reason: describe(error) });
};

export const showTooManyQuestions = (numQuestions: number) => {
  void saveFailed.open({
    reason: intl.formatToPlainString(t.ONBOARDING_PROMPT_SAVE_TOO_MANY_PROMPTS_IN_ONBOARDING, { numQuestions }),
  });
};

export const showInvalidGuide = () => {
  void guideSaveFailed.open({ reason: intl.string(t.GUILD_SETTINGS_ONBOARDING_HOME_SAVE_FAILED_REASON) });
};

export const showGuideSaveError = (error: unknown) => {
  const messages = error instanceof APIError ? Object.values(error.fields) : [];
  const fallback = getErrorMessage(error) ?? '';

  void guideSaveFailed.open({
    reason: intl.format(t.GUILD_SETTINGS_ONBOARDING_HOME_SAVE_FAILED_INVALID_WITH_DETAILS, {
      errorMessage: messages.length > 0 ? messages.join(', ') : fallback,
    }),
  });
};

/** Tells about a request that failed, and lets it fail. */
export const withErrorWindow = async (
  request: () => Promise<unknown>,
  show: (error: unknown) => void = showSaveError,
) => {
  try {
    await request();
  } catch (error) {
    show(error);

    throw error;
  }
};
