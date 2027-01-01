import { intl, t } from '@discord/i18n';
import { defineAlert, getFieldErrors } from '@/features/modals';
import { client } from '@/shared/lib/client';

const emailSent = defineAlert(({ email }: { email: string }) => ({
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
    void emailNotSent.open({ reason: getFieldErrors(error).email });

    return;
  }

  void emailSent.open({ email });
};
