import { intl, t } from '@discord-react/intl';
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
    name: 'Stage Channel',
    value: StageInstance,
    desc: stageChannels.length > 0 ? 'Great for larger community audio events.' : 'There are no available channels.',
    leadingIcon: StageIcon,
    disabled: stageChannels.length === 0,
  };

  const options: RadioGroupOption<GuildScheduledEventEntityType>[] = [
    ...(guild.features?.includes('COMMUNITY' as never) ? [stageOption] : []),
    {
      name: 'Voice Channel',
      value: Voice,
      desc:
        voiceChannels.length > 0
          ? 'Hang out with voice, video, screenshare, and Go Live.'
          : 'There are no available channels.',
      leadingIcon: VoiceNormalIcon,
      disabled: voiceChannels.length === 0,
    },
    {
      name: 'Somewhere Else',
      value: External,
      desc: canCreateExternal
        ? 'Text channel, external link, or in-person location.'
        : 'You do not have the required server or channel permission.',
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
      <StepHeading title="Where is your event?" subtitle="So no one gets lost on where to go." />

      <RadioGroup
        aria-label="Where is your event?"
        value={draft.entityType ?? undefined}
        options={options}
        onChange={selectType}
        disabled={hasStarted}
        helperText={hasStarted ? 'You cannot edit the location type of an event after it starts.' : undefined}
      />

      {draft.entityType === External && (
        <TextInput
          label="Enter a location"
          required
          placeholder="Add a location, link, or something."
          maxLength={100}
          value={draft.location}
          onChange={(location) => onChange({ location })}
          inputRef={locationRef}
        />
      )}

      {draft.entityType && draft.entityType !== External && (
        <ChannelPicker
          label={isStage ? 'Stage channel' : 'Select a channel'}
          required
          placeholder={intl.string(t.SELECT_PLACEHOLDER)}
          iconSize="md"
          channels={channelsOfType}
          value={draft.channelId}
          onChange={(channelId) => onChange({ channelId })}
          disabled={hasStarted}
          helperText={
            channel && isPrivateChannel(channel)
              ? 'Events in private channels will only be visible to people who can access that channel.'
              : undefined
          }
        />
      )}
    </Stack>
  );
};
