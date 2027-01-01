import { intl, t } from '@discord/i18n';
import { useState, type ReactNode } from 'react';
import { Checkbox, Clickable, Text, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import { ChannelIcon } from '@/shared/components/ChannelIcon';
import type { ChannelSummary } from '@/shared/lib/channels';
import { makeChannelPublic } from '@/features/channels/lib/makeChannelPublic';
import styles from './MakePublicStep.module.css';

interface MakePublicStepProps extends ModalRenderProps {
  channels: ChannelSummary[];
  channelId?: string;
}

const renderEveryone = (text: ReactNode, key: string) => (
  <Text key={key} tag="span" variant="body-xs/medium" color="interactive-text-active">
    {text}
  </Text>
);

const renderPermission = (text: ReactNode, key: string) => (
  <Text key={key} tag="span" variant="body-xs/normal" color="text-brand">
    {text}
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

  /** Nobody waits for it, and Discord doesn't say when it fails. */
  const save = () => {
    channels
      .filter(({ id }) => selectedIds.includes(id))
      .forEach((channel) => void makeChannelPublic(channel).catch(() => undefined));
  };

  return (
    <FormModal
      {...props}
      title={intl.string(t.GUILD_SETTINGS_DEPRIVATE_TITLE)}
      subtitle={intl.string(t.GUILD_SETTINGS_DEPRIVATE_SUBTITLE)}
      submitText={intl.string(t.GUILD_SETTINGS_UPDATE_PERMISSIONS)}
      canSubmit={selectedIds.length > 0}
      focusesSubmit
      onSubmit={save}
      input={
        <div className={styles.header}>
          <Text className={styles.count} variant="body-sm/medium" color="text-muted">
            {intl.format(t.GUILD_SETTINGS_DEPRIVATE_CHANNEL_COUNT, { count: channels.length })}
          </Text>

          <div className={styles.selectAll}>
            <Checkbox
              label={intl.string(t.SELECT_ALL)}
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
        {intl.format(t.GUILD_SETTINGS_DEPRIVATE_EXPLAINER_4, {
          emphasisHook: renderEveryone,
          brandHook: renderPermission,
        })}
      </Text>
    </FormModal>
  );
};
