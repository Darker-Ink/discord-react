import { Anchor, Field, Stack, Switch, Text } from 'discord-mana';
import { CopyField } from '@/shared/components/CopyField';
import { describeExpiry, type InviteSettings } from '@/features/invites/lib/inviteSettings';

interface InviteLinkFieldProps {
  label?: string;
  url: string;
  settings: InviteSettings;

  /** The server's own link. It has no settings. */
  isVanityUrl: boolean;

  /** Shows "Bypass Join Applications". */
  canSkipApplication: boolean;

  error?: string;
  onChange: (settings: InviteSettings) => void;

  /** Leaves out the link to the settings without it. */
  onEdit?: () => void;
}

/** The invite link, how long it works and what went wrong with it. */
export const InviteLinkField = ({
  label,
  url,
  settings,
  isVanityUrl,
  canSkipApplication,
  error,
  onChange,
  onEdit,
}: InviteLinkFieldProps) => (
  <Field label={label}>
    <Stack gap={16}>
      <CopyField value={url} disabled={!url} />

      {canSkipApplication && (
        <Switch
          label="Bypass Join Applications"
          description="New members joining through this link will join immediately without going through join applications."
          checked={settings.skipsApplication}
          onChange={(skipsApplication) => onChange({ ...settings, skipsApplication })}
        />
      )}

      <Text variant="body-xs/normal" color="text-muted">
        {isVanityUrl ? "Using this server's custom invite link." : describeExpiry(settings)}{' '}
        {onEdit && !isVanityUrl && <Anchor onClick={onEdit}>Edit invite link.</Anchor>}
      </Text>

      {error && (
        <Text variant="body-xs/normal" color="text-feedback-critical" role="alert">
          {error}
        </Text>
      )}
    </Stack>
  </Field>
);
