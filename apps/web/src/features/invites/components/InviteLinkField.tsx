import { intl, t } from '@discord-react/intl';
import { Anchor, Field, Stack, Switch, Text } from 'discord-mana';
import { CopyField } from '@/shared/components/CopyField';
import { describeExpiry, type InviteSettings } from '@/features/invites/lib/inviteSettings';
import { InviteError } from './InviteError';

interface InviteLinkFieldProps {
  label?: string;
  url: string;
  autoFocus?: boolean;
  settings: InviteSettings;

  /** The server's own link. It has no settings. */
  isVanityUrl: boolean;

  /** Shows "Bypass Join Applications". */
  canSkipApplication: boolean;

  /** What went wrong while making the link. */
  error?: unknown;

  onViewInvites?: () => void;
  onChange: (settings: InviteSettings) => void;

  /** Leaves out the link to the settings without it. */
  onEdit?: () => void;
}

/** The invite link, how long it works and what went wrong with it. */
export const InviteLinkField = ({
  label,
  url,
  autoFocus,
  settings,
  isVanityUrl,
  canSkipApplication,
  error,
  onViewInvites,
  onChange,
  onEdit,
}: InviteLinkFieldProps) => (
  <Field label={label}>
    <Stack gap={16}>
      <CopyField value={url} disabled={!url} autoFocus={autoFocus} />

      {canSkipApplication && (
        <Switch
          label="Bypass Join Applications"
          description="New members joining through this link will join immediately without going through join applications."
          checked={settings.skipsApplication}
          onChange={(skipsApplication) => onChange({ ...settings, skipsApplication })}
        />
      )}

      {(url || error === undefined) && (
        <Text variant="body-xs/normal" color="text-muted">
          {isVanityUrl ? "Using this server's custom invite link." : describeExpiry(settings)}{' '}
          {onEdit && !isVanityUrl && <Anchor onClick={onEdit}>{intl.string(t.INVITE_EDIT_LINK)}</Anchor>}
        </Text>
      )}

      {error !== undefined && <InviteError error={error} onViewInvites={onViewInvites} />}
    </Stack>
  </Field>
);
