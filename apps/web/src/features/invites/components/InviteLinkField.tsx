import { intl, t } from '@discord/i18n';
import { Anchor, Field, Stack, Switch, Text } from 'discord-mana';
import { CopyField } from '@/shared/components/CopyField';
import { useStreamerMode } from '@/shared/lib/streamerMode';
import { describeExpiry, type InviteSettings } from '@/features/invites/lib/inviteSettings';
import { InviteError } from './InviteError';

interface InviteLinkFieldProps {
  label?: string;
  url: string;
  autoFocus?: boolean;

  /** Left out when the user can't make a link, or Discord wouldn't. */
  settings?: InviteSettings;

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
  canSkipApplication,
  error,
  onViewInvites,
  onChange,
  onEdit,
}: InviteLinkFieldProps) => {
  const hidesLink = useStreamerMode('hidesInvites');

  return (
    <Field label={label}>
      <Stack gap={16}>
        <CopyField
          value={url}
          autoFocus={autoFocus}
          hideMessage={hidesLink ? intl.string(t.INSTANT_INVITE_HIDDEN) : undefined}
        />

        {settings && canSkipApplication && (
          <Switch
            label={intl.string(t.BYPASS_JOIN_APPLICATIONS)}
            description={intl.string(t.BYPASS_JOIN_APPLICATIONS_EXPLAINER)}
            checked={settings.skipsApplication}
            onChange={(skipsApplication) => onChange({ ...settings, skipsApplication })}
          />
        )}

        {settings && (
          <Text variant="body-xs/normal" color="text-muted">
            {describeExpiry(settings)} {onEdit && <Anchor onClick={onEdit}>{intl.string(t.INVITE_EDIT_LINK)}</Anchor>}
          </Text>
        )}

        {error !== undefined && <InviteError error={error} onViewInvites={onViewInvites} />}
      </Stack>
    </Field>
  );
};
