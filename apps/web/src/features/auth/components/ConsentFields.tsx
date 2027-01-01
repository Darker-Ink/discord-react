import type { LocationMetadata } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Checkbox, Stack, Text } from 'discord-mana';
import { PRIVACY_URL, TERMS_URL } from '@/shared/lib/policies';

const LINKS = { termsURL: TERMS_URL, privacyURL: PRIVACY_URL };

interface ConsentFieldsProps {
  location: LocationMetadata | null;
  hasConsent: boolean;
  wantsEmails: boolean;
  onConsentChange: (hasConsent: boolean) => void;
  onEmailsChange: (wantsEmails: boolean) => void;
}

/** What has to be asked depends on where the user is. */
export const ConsentFields = ({
  location,
  hasConsent,
  wantsEmails,
  onConsentChange,
  onEmailsChange,
}: ConsentFieldsProps) => (
  <Stack gap={8}>
    {location?.promotional_email_opt_in?.required && (
      <Checkbox
        label={intl.string(t.PROMOTIONAL_EMAIL_OPT_IN_CONSENT)}
        labelType="secondary"
        checked={wantsEmails}
        onChange={onEmailsChange}
      />
    )}

    {location?.consent_required ? (
      <Checkbox
        label={intl.format(t.TERMS_PRIVACY_OPT_IN, LINKS)}
        labelType="secondary"
        checked={hasConsent}
        onChange={onConsentChange}
      />
    ) : (
      <Text variant="body-sm/normal" color="text-subtle">
        {intl.format(t.TERMS_PRIVACY_EXPERIMENT, LINKS)}
      </Text>
    )}
  </Stack>
);
