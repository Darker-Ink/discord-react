import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import { Modal, Select, Stack, type ModalRenderProps } from 'discord-mana';
import { client } from '@/shared/lib/client';
import { PauseSwitch } from './PauseSwitch';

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

  const save = () => {
    // Discord closes it right away and says nothing when it fails.
    void client.incidents.setPaused(guildId, current).catch(() => {});
    modalProps.onClose();
  };

  return (
    <Modal
      {...modalProps}
      title={intl.string(t.GUILD_SERVER_LOCKDOWN_TITLE)}
      actions={[
        { text: intl.string(t.CANCEL), variant: 'secondary', onClick: modalProps.onClose },
        {
          text: intl.string(t.GUILD_SERVER_LOCKDOWN_MODAL_CTA),
          variant: 'primary',
          disabled: !hasChanges,
          onClick: save,
        },
      ]}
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

        <PauseSwitch
          title={intl.string(t.DISABLE_INVITES)}
          description={intl.string(t.GUILD_INVITE_DISABLE_ACTION_SHEET_DESCRIPTION)}
          isPaused={current.pausesInvites}
          onChange={(pausesInvites) => setCurrent({ ...current, pausesInvites })}
          disabledText={areInvitesDisabled ? intl.string(t.INVITES_PERMANENTLY_DISABLED_TIP) : undefined}
        />

        <PauseSwitch
          title={intl.string(t.DISABLE_DMS)}
          description={intl.string(t.GUILD_DMS_DISABLE_ACTION_SHEET_DESCRIPTION)}
          isPaused={current.pausesDms}
          onChange={(pausesDms) => setCurrent({ ...current, pausesDms })}
        />
      </Stack>
    </Modal>
  );
};
