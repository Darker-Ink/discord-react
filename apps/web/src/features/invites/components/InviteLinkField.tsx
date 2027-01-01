import { intl, t } from '@discord-react/intl';
import { Anchor, Field, Stack, Switch, Text } from 'discord-mana';
import { CopyField } from '@/shared/components/CopyField';
import { describeExpiry, type InviteSettings } from '@/features/invites/lib/inviteSettings';
import { InviteError } from './InviteError';

interface InviteLinkFieldProps {
  label?: string;
  url: string;

  /** Without one there's only the address of Discord's invites. */
  hasCode: boolean;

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
  hasCode,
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
      <CopyField value={url} autoFocus={autoFocus} />

      {canSkipApplication && (
        <Switch
          label={intl.string(t.BYPASS_JOIN_APPLICATIONS)}
          description={intl.string(t.BYPASS_JOIN_APPLICATIONS_EXPLAINER)}
          checked={settings.skipsApplication}
          onChange={(skipsApplication) => onChange({ ...settings, skipsApplication })}
        />
      )}

      {(hasCode || error === undefined) && (
        <Text variant="body-xs/normal" color="text-muted">
          {isVanityUrl ? intl.string(t.INVITE_VANITY_URL_USED) : describeExpiry(settings)}{' '}
          {onEdit && !isVanityUrl && <Anchor onClick={onEdit}>{intl.string(t.INVITE_EDIT_LINK)}</Anchor>}
        </Text>
      )}

      {error !== undefined && <InviteError error={error} onViewInvites={onViewInvites} />}
    </Stack>
  </Field>
);
