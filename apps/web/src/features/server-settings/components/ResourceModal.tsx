import { useState } from 'react';
import { Text, TextArea, TextInput, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import { ChannelPicker } from '@/shared/components/ChannelPicker';
import type { ChannelSummary } from '@/shared/lib/channels';
import { RemoveButton } from './RemoveButton';
import { SettingsSection } from './SettingsSection';
import { ThumbnailButton } from './ThumbnailButton';

export interface ServerResource {
  channel_id: string;
  title: string;
  description: string;

  /** A URL, or a data URI for a new one. */
  icon: string | null;
}

interface ResourceModalProps extends ModalRenderProps {
  resource?: ServerResource;

  /** The channels @everyone can read but not write in, without the ones that are a resource already. */
  channels: ChannelSummary[];

  onSave: (resource: ServerResource) => unknown;
  onRemove?: () => void;
}

/** A channel that's worth reading, shown in the server guide. */
export const ResourceModal = ({ resource, channels, onSave, onRemove, ...props }: ResourceModalProps) => {
  const [channelId, setChannelId] = useState(resource?.channel_id ?? null);
  const [title, setTitle] = useState(resource?.title ?? '');
  const [description, setDescription] = useState(resource?.description ?? '');
  const [icon, setIcon] = useState(resource?.icon ?? null);

  const save = () => {
    if (channelId) {
      return onSave({ channel_id: channelId, title: title.trim(), description: description.trim(), icon });
    }
  };

  return (
    <FormModal
      {...props}
      title="Edit resource"
      submitText="Save"
      canSubmit={!!channelId && title.trim() !== ''}
      onSubmit={save}
      actionBarInput={resource && onRemove && <RemoveButton onRemove={onRemove} onClose={props.onClose} />}
    >
      <SettingsSection title="1. Choose a resource channel" isRequired>
        <ChannelPicker
          label="Resource channel"
          hideLabel
          channels={channels}
          value={channelId}
          onChange={setChannelId}
          placeholder="Select..."
        />

        <Text variant="body-xs/medium" color="text-muted">
          You can only select channels that are readonly for @everyone.
        </Text>
      </SettingsSection>

      <SettingsSection title="2. Give this resource a name" isRequired>
        <TextInput
          aria-label="Resource name"
          placeholder="#rules might be Rules"
          maxLength={30}
          value={title}
          onChange={setTitle}
        />
      </SettingsSection>

      <SettingsSection title="3. Give this resource a description">
        <TextArea
          aria-label="Resource description"
          placeholder="Ex: Rules for the server"
          maxLength={200}
          value={description}
          onChange={setDescription}
        />
      </SettingsSection>

      <SettingsSection
        title="4. Upload a custom thumbnail"
        description="72x72 minimum. 1:1 aspect ratio. PNG, JPG"
        trailing={<ThumbnailButton aria-label="Upload a custom thumbnail" image={icon} onChange={setIcon} />}
      />
    </FormModal>
  );
};
