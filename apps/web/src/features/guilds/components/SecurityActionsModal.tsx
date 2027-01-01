import { useState } from 'react';
import { Select, Stack, Switch, Tooltip, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import { client } from '@/shared/lib/client';
import styles from './SecurityActionsModal.module.css';

const HOURS = [1, 2, 4, 6, 12, 24];
const DEFAULT_HOURS = 2;

const DURATIONS = HOURS.map((hours) => ({
  id: String(hours),
  value: hours,
  label: hours === 1 ? '1 hour' : `${hours} hours`,
}));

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
      label="Pause Invites"
      description="Temporarily stop new members from joining this server via invite or vanity links."
      checked={current.pausesInvites}
      disabled={areInvitesDisabled}
      onChange={(pausesInvites) => setCurrent({ ...current, pausesInvites })}
    />
  );

  return (
    <FormModal
      {...modalProps}
      title="Security Actions"
      submitText="Save"
      canSubmit={hasChanges}
      onSubmit={() => client.incidents.setPaused(guildId, current)}
    >
      <Stack gap={16}>
        <Select
          label="Select a time"
          hideLabel
          fullWidth
          placeholder="Select a time"
          selectionMode="single"
          options={DURATIONS}
          value={current.hours}
          onSelectionChange={(hours) => setCurrent({ ...current, hours: Number(hours) })}
        />

        <div className={styles.action}>
          {areInvitesDisabled ? (
            <Tooltip text="Invites to this server are currently permanently disabled." asContainer tag="div">
              {invitesSwitch}
            </Tooltip>
          ) : (
            invitesSwitch
          )}
        </div>

        <div className={styles.action}>
          <Switch
            label="Pause DMs"
            description="Temporarily stop new direct messages from being sent between members in your server. Friends can still DM each other, moderators can still DM members, and your Apps can still DM members."
            checked={current.pausesDms}
            onChange={(pausesDms) => setCurrent({ ...current, pausesDms })}
          />
        </div>
      </Stack>
    </FormModal>
  );
};
