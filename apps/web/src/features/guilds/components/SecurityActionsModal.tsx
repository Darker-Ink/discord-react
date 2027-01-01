import { intl, t } from '@discord-react/intl';
import { useState } from 'react';
import { Select, Stack, Switch, Tooltip, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import { client } from '@/shared/lib/client';
import styles from './SecurityActionsModal.module.css';

const DEFAULT_HOURS = 2;

const DURATIONS = [
  { hours: 1, label: t.GUILD_SERVER_LOCKDOWN_DURATION_1_HOUR },
  { hours: 2, label: t.GUILD_SERVER_LOCKDOWN_DURATION_2_HOURS },
  { hours: 4, label: t.GUILD_SERVER_LOCKDOWN_DURATION_4_HOURS },
  { hours: 6, label: t.GUILD_SERVER_LOCKDOWN_DURATION_6_HOURS },
  { hours: 12, label: t.GUILD_SERVER_LOCKDOWN_DURATION_12_HOURS },
  { hours: 24, label: t.GUILD_SERVER_LOCKDOWN_DURATION_24_HOURS },
];

/** From the server's `incidents_data`. */
export interface GuildIncidents {
  invites_disabled_until: string | null;
  dms_disabled_until: string | null;
  lockdown_duration_hours?: number | null;
}

interface SecurityActionsModalProps extends ModalRenderProps {
  guildId: string;
  incidents: GuildIncidents | null;

  /** Invites can also be paused for good in the server's settings. */
  areInvitesDisabled?: boolean;
}

const isInFuture = (date: string | null | undefined) => date != null && new Date(date) > new Date();

export const SecurityActionsModal = ({
  guildId,
  incidents,
  areInvitesDisabled = false,
  ...modalProps
}: SecurityActionsModalProps) => {
  const initial = {
    hours: incidents?.lockdown_duration_hours ?? DEFAULT_HOURS,
    pausesInvites: isInFuture(incidents?.invites_disabled_until) || areInvitesDisabled,
    pausesDms: isInFuture(incidents?.dms_disabled_until),
  };

  const [saved] = useState(initial);
  const [current, setCurrent] = useState(initial);

  const hasChanges =
    current.hours !== saved.hours ||
    current.pausesInvites !== saved.pausesInvites ||
    current.pausesDms !== saved.pausesDms;

  const invitesSwitch = (
    <Switch
      label={intl.string(t.DISABLE_INVITES)}
      description={intl.string(t.GUILD_INVITE_DISABLE_ACTION_SHEET_DESCRIPTION)}
      checked={current.pausesInvites}
      disabled={areInvitesDisabled}
      onChange={(pausesInvites) => setCurrent({ ...current, pausesInvites })}
    />
  );

  return (
    <FormModal
      {...modalProps}
      title={intl.string(t.GUILD_SERVER_LOCKDOWN_TITLE)}
      submitText={intl.string(t.GUILD_SERVER_LOCKDOWN_MODAL_CTA)}
      canSubmit={hasChanges}
      onSubmit={() => client.incidents.setPaused(guildId, current)}
    >
      <Stack gap={16}>
        <Select
          label={intl.string(t.GUILD_SERVER_LOCKDOWN_DURATION_PLACEHOLDER)}
          hideLabel
          fullWidth
          placeholder={intl.string(t.GUILD_SERVER_LOCKDOWN_DURATION_PLACEHOLDER)}
          selectionMode="single"
          options={DURATIONS.map(({ hours, label }) => ({
            id: String(hours),
            value: hours,
            label: intl.string(label),
          }))}
          value={current.hours}
          onSelectionChange={(hours) => setCurrent({ ...current, hours: Number(hours) })}
        />

        <div className={styles.action}>
          {areInvitesDisabled ? (
            <Tooltip text={intl.string(t.INVITES_PERMANENTLY_DISABLED_TIP)} asContainer tag="div">
              {invitesSwitch}
            </Tooltip>
          ) : (
            invitesSwitch
          )}
        </div>

        <div className={styles.action}>
          <Switch
            label={intl.string(t.DISABLE_DMS)}
            description={intl.string(t.GUILD_DMS_DISABLE_ACTION_SHEET_DESCRIPTION)}
            checked={current.pausesDms}
            onChange={(pausesDms) => setCurrent({ ...current, pausesDms })}
          />
        </div>
      </Stack>
    </FormModal>
  );
};
