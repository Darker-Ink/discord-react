import type { LocationMetadata } from '@discord-react/core';
import { Anchor, Checkbox, Stack, Text } from 'discord-mana';

const TERMS_URL = 'https://discord.com/terms';
const PRIVACY_URL = 'https://discord.com/privacy';

const termsLink = <Anchor href={TERMS_URL}>Terms of Service</Anchor>;
const privacyLink = <Anchor href={PRIVACY_URL}>Privacy Policy</Anchor>;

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
        label="(Optional) It’s okay to send me emails with Discord updates, tips, and special offers. You can opt out at any time."
        labelType="secondary"
        checked={wantsEmails}
        onChange={onEmailsChange}
      />
    )}

    {location?.consent_required ? (
      <Checkbox
        label={
          <>
            I have read and agree to Discord&apos;s {termsLink} and {privacyLink}.
          </>
        }
        labelType="secondary"
        checked={hasConsent}
        onChange={onConsentChange}
      />
    ) : (
      <Text variant="body-sm/normal" color="text-subtle">
        By clicking “Create Account,” you agree to Discord&apos;s {termsLink} and have read the {privacyLink}
      </Text>
    )}
  </Stack>
);
