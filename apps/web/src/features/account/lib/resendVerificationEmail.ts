import { APIError } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { defineAlert } from '@/features/modals';
import { client } from '@/shared/lib/client';

const emailSent = defineAlert(({ email }: { email: string }) => ({
  isButtonFocused: false,
  title: intl.string(t.VERIFICATION_EMAIL_TITLE),
  subtitle: intl.format(t.VERIFICATION_EMAIL_BODY, { email }),
}));

const emailNotSent = defineAlert(({ reason }: { reason?: string }) => ({
  title: intl.string(t.VERIFICATION_EMAIL_ERROR_TITLE),
  subtitle: reason ?? intl.string(t.VERIFICATION_EMAIL_ERROR_BODY),
}));

/** Mails the link that verifies the address again, and says how that went. */
export const resendVerificationEmail = async (email: string) => {
  try {
    await client.account.resendVerificationEmail();
  } catch (error) {
    const reason = error instanceof APIError ? error.body.email : undefined;

    void emailNotSent.open({ reason: reason ? String(reason) : undefined });

    return;
  }

  void emailSent.open({ email });
};
