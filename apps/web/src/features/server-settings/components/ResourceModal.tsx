import { MaxLength } from '@discord/core';
import { useState } from 'react';
import { Text, TextArea, TextInput, type ModalRenderProps } from 'discord-mana';
import { intl, t } from '@discord/i18n';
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
      return onSave({ channel_id: channelId, title, description, icon });
    }
  };

  return (
    <FormModal
      {...props}
      title={intl.string(t.GUILD_SETTINGS_ONBOARDING_RESOURCE_MODAL_TITLE)}
      submitText={intl.string(t.SAVE)}
      canSubmit={!!channelId && title !== ''}
      onSubmit={save}
      actionBarInput={resource && onRemove && <RemoveButton onRemove={onRemove} onClose={props.onClose} />}
    >
      <SettingsSection title={intl.string(t.GUILD_SETTINGS_ONBOARDING_RESOURCE_CHANNEL)} isRequired>
        <ChannelPicker
          label={intl.string(t.GUILD_SETTINGS_ONBOARDING_RESOURCE_CHANNEL)}
          hideLabel
          channels={channels}
          value={channelId}
          onChange={setChannelId}
          placeholder={intl.string(t.SELECT_PLACEHOLDER)}
        />

        <Text variant="body-xs/medium" color="text-muted">
          {intl.string(t.GUILD_SETTINGS_ONBOARDING_RESOURCE_CHANNEL_EXPLAINER)}
        </Text>
      </SettingsSection>

      <SettingsSection title={intl.string(t.GUILD_SETTINGS_ONBOARDING_RESOURCE_TITLE)} isRequired>
        <TextInput
          placeholder={intl.string(t.GUILD_SETTINGS_ONBOARDING_RESOURCE_TITLE_PLACEHOLDER)}
          maxLength={MaxLength.ResourceTitle}
          value={title}
          onChange={setTitle}
        />
      </SettingsSection>

      <SettingsSection title={intl.string(t.GUILD_SETTINGS_ONBOARDING_RESOURCE_DESCRIPTION)}>
        <TextArea
          placeholder={intl.string(t.GUILD_SETTINGS_ONBOARDING_RESOURCE_DESCRIPTION_PLACEHOLDER)}
          maxLength={MaxLength.ResourceDescription}
          value={description}
          onChange={setDescription}
        />
      </SettingsSection>

      <SettingsSection
        title={intl.string(t.GUILD_SETTINGS_ONBOARDING_RESOURCE_UPLOAD)}
        description={intl.string(t.GUILD_SETTINGS_ONBOARDING_RESOURCE_UPLOAD_EXPLAINER)}
        trailing={
          <ThumbnailButton
            aria-label={intl.string(t.GUILD_SETTINGS_ONBOARDING_RESOURCE_UPLOAD)}
            image={icon}
            onChange={setIcon}
          />
        }
      />
    </FormModal>
  );
};
