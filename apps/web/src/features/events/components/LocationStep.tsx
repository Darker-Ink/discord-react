import { MaxLength } from '@discord/core';
import { intl, t } from '@discord/i18n';
import type { Ref } from 'react';
import { ChannelType, GuildScheduledEventEntityType } from 'discord-api-types/v10';
import {
  LocationIcon,
  RadioGroup,
  Stack,
  StageIcon,
  TextInput,
  VoiceNormalIcon,
  type RadioGroupOption,
} from 'discord-mana';
import { changeEntityType, type DraftChange, type EventDraft } from '@/features/events/lib/eventDraft';
import type { EventFormData } from '@/features/events/lib/types';
import { ChannelPicker } from '@/shared/components/ChannelPicker';
import { isPrivateChannel } from '@/shared/lib/channels';
import { StepHeading } from './StepHeading';

const { StageInstance, Voice, External } = GuildScheduledEventEntityType;

interface LocationStepProps extends EventFormData {
  draft: EventDraft;
  onChange: (change: DraftChange) => void;
  hasStarted: boolean;
  locationRef: Ref<HTMLInputElement>;
}

/** Whether it's in a stage channel, a voice channel or somewhere else, and where. */
export const LocationStep = ({
  guild,
  channels = [],
  canCreateExternal = true,
  draft,
  onChange,
  hasStarted,
  locationRef,
}: LocationStepProps) => {
  const stageChannels = channels.filter(({ type }) => type === ChannelType.GuildStageVoice);
  const voiceChannels = channels.filter(({ type }) => type === ChannelType.GuildVoice);
  const isStage = draft.entityType === StageInstance;
  const channelsOfType = isStage ? stageChannels : voiceChannels;
  const channel = channelsOfType.find(({ id }) => id === draft.channelId);

  const stageOption: RadioGroupOption<GuildScheduledEventEntityType> = {
    name: intl.string(t.STAGE_CHANNEL),
    value: StageInstance,

    desc: intl.string(
      stageChannels.length > 0
        ? t.GUILD_EVENT_LOCATION_OPTION_STAGE_HINT
        : t.GUILD_EVENT_LOCATION_DISABLED_NO_AVAILABLE_CHANNEL,
    ),

    leadingIcon: StageIcon,
    disabled: stageChannels.length === 0,
  };

  const options: RadioGroupOption<GuildScheduledEventEntityType>[] = [
    ...(guild.features?.includes('COMMUNITY' as never) ? [stageOption] : []),
    {
      name: intl.string(t.VOICE_CHANNEL),
      value: Voice,

      desc: intl.string(
        voiceChannels.length > 0
          ? t.GUILD_EVENT_LOCATION_OPTION_VOICE_HINT
          : t.GUILD_EVENT_LOCATION_DISABLED_NO_AVAILABLE_CHANNEL,
      ),

      leadingIcon: VoiceNormalIcon,
      disabled: voiceChannels.length === 0,
    },
    {
      name: intl.string(t.GUILD_EVENT_LOCATION_EXTERNAL),
      value: External,

      desc: intl.string(
        canCreateExternal
          ? t.GUILD_EVENT_LOCATION_OPTION_ELSEWHERE_HINT
          : t.GUILD_EVENT_LOCATION_DISABLED_NO_PERMISSION,
      ),

      leadingIcon: LocationIcon,
      disabled: !canCreateExternal,
    },
  ];

  const selectType = (type: GuildScheduledEventEntityType) => {
    const [firstChannel] = { [StageInstance]: stageChannels, [Voice]: voiceChannels, [External]: [] }[type];

    onChange(changeEntityType(draft, type, firstChannel?.id ?? null));
  };

  return (
    <Stack gap={16}>
      <StepHeading
        title={intl.string(t.GUILD_EVENT_LOCATION_TITLE)}
        subtitle={intl.string(t.GUILD_EVENT_LOCATION_SUBTITLE)}
      />

      <RadioGroup
        aria-label={intl.string(t.GUILD_EVENT_LOCATION_TITLE)}
        value={draft.entityType ?? undefined}
        options={options}
        onChange={selectType}
        disabled={hasStarted}
        helperText={hasStarted ? intl.string(t.GUILD_EVENT_LOCATION_DISABLED_CANNOT_EDIT) : undefined}
      />

      {draft.entityType === External && (
        <TextInput
          label={intl.string(t.GUILD_EVENT_LOCATION_ELSEWHERE_FIELD_LABEL)}
          required
          placeholder={intl.string(t.GUILD_EVENT_LOCATION_OPTION_ELSEWHERE_PLACEHOLDER)}
          maxLength={MaxLength.EventLocation}
          value={draft.location}
          onChange={(location) => onChange({ location })}
          inputRef={locationRef}
        />
      )}

      {draft.entityType && draft.entityType !== External && (
        <ChannelPicker
          label={intl.string(
            isStage ? t.START_STAGE_MODAL_SET_TOPIC_SELECT_LABEL : t.GUILD_EVENT_LOCATION_VOICE_FIELD_LABEL,
          )}
          required
          placeholder={intl.string(t.SELECT_PLACEHOLDER)}
          iconSize="md"
          channels={channelsOfType}
          value={draft.channelId}
          onChange={(channelId) => onChange({ channelId })}
          disabled={hasStarted}
          helperText={channel && isPrivateChannel(channel) ? intl.string(t.GUILD_EVENT_PRIVATE_DESCRIPTION) : undefined}
        />
      )}
    </Stack>
  );
};
