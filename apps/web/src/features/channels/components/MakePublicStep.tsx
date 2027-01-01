import { useState } from 'react';
import { Checkbox, Clickable, Text, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import { ChannelIcon } from '@/shared/components/ChannelIcon';
import type { ChannelSummary } from '@/shared/lib/channels';
import { pluralize } from '@/shared/lib/pluralize';
import { makeChannelPublic } from '@/features/channels/lib/makeChannelPublic';
import styles from './MakePublicStep.module.css';

interface MakePublicStepProps extends ModalRenderProps {
  channels: ChannelSummary[];
  channelId?: string;
}

const Everyone = () => (
  <Text tag="span" variant="body-xs/medium" color="interactive-text-active">
    @everyone
  </Text>
);

const Permission = ({ children }: { children: string }) => (
  <Text tag="span" variant="body-xs/normal" color="text-brand">
    {children}
  </Text>
);

interface ChannelRowProps {
  channel: ChannelSummary;
  isSelected: boolean;
  onToggle: () => void;
}

const ChannelRow = ({ channel, isSelected, onToggle }: ChannelRowProps) => (
  <Clickable
    className={styles.channel}
    role="checkbox"
    aria-checked={isSelected}
    aria-label={channel.name ?? undefined}
    onClick={onToggle}
  >
    <ChannelIcon className={styles.icon} channel={channel} size="xs" />

    <Text className={styles.name} variant="body-md/medium" lineClamp={1}>
      {channel.name}
    </Text>

    <Checkbox displayOnly usageVariant="indicator" checked={isSelected} />
  </Clickable>
);

export const MakePublicStep = ({ channels, channelId, ...props }: MakePublicStepProps) => {
  const [selectedIds, setSelectedIds] = useState(() =>
    channels.filter(({ id }) => id === channelId).map(({ id }) => id),
  );

  const hasAll = channels.length > 0 && selectedIds.length === channels.length;

  const toggle = (id: string) => {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((selectedId) => selectedId !== id) : [...current, id],
    );
  };

  const save = () => {
    return Promise.all(channels.filter(({ id }) => selectedIds.includes(id)).map(makeChannelPublic));
  };

  return (
    <FormModal
      {...props}
      title="Update Channel Permissions"
      subtitle="Select channels to allow everyone to either view this channel and/or connect to voice"
      submitText="Update Permissions"
      canSubmit={selectedIds.length > 0}
      onSubmit={save}
      input={
        <div className={styles.header}>
          <Text className={styles.count} variant="body-sm/medium" color="text-muted">
            {pluralize(channels.length, 'Private Channel')}
          </Text>

          <div className={styles.selectAll}>
            <Checkbox
              label="Select All"
              labelType="secondary"
              checked={hasAll}
              onChange={() => setSelectedIds(hasAll ? [] : channels.map(({ id }) => id))}
            />
          </div>
        </div>
      }
    >
      <div className={styles.channels}>
        {channels.map((channel) => (
          <ChannelRow
            key={channel.id}
            channel={channel}
            isSelected={selectedIds.includes(channel.id)}
            onToggle={() => toggle(channel.id)}
          />
        ))}
      </div>

      <Text className={styles.note} variant="body-xs/normal" color="text-muted">
        <Everyone /> role will be granted <Permission>View Channel</Permission> and <Permission>Connect</Permission>{' '}
        permissions.
      </Text>
    </FormModal>
  );
};
