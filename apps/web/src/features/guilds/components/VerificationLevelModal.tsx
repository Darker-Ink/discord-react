import { useState } from 'react';
import { GuildVerificationLevel, type APIGuild } from 'discord-api-types/v10';
import { RadioGroup, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import { client } from '@/shared/lib/client';

const LEVELS = [
  { name: 'None', value: GuildVerificationLevel.None, desc: 'Unrestricted' },
  {
    name: 'Low',
    value: GuildVerificationLevel.Low,
    desc: 'Must have a verified email on their Discord account.',
  },
  {
    name: 'Medium',
    value: GuildVerificationLevel.Medium,
    desc: 'Must also be registered on Discord for longer than 5 minutes.',
  },
  {
    name: 'High',
    value: GuildVerificationLevel.High,
    desc: 'Must also be a member of this server for longer than 10 minutes.',
  },
  {
    name: 'Highest',
    value: GuildVerificationLevel.VeryHigh,
    desc: 'Must have a verified phone on their Discord account.',
  },
].map((level) => ({ ...level, value: String(level.value) }));

interface VerificationLevelModalProps extends ModalRenderProps {
  guild: Pick<APIGuild, 'id' | 'verification_level'>;

  /** Community servers need at least the low level. */
  isCommunity: boolean;
}

export const VerificationLevelModal = ({ guild, isCommunity, ...modalProps }: VerificationLevelModalProps) => {
  const [level, setLevel] = useState(String(guild.verification_level));

  return (
    <FormModal
      {...modalProps}
      title="Verification Level"
      subtitle={
        <>
          Members of the server must meet the following criteria before they can send messages in text channels or
          initiate a direct message conversation. If a member has an assigned role and server onboarding is not enabled,
          this does not apply. <strong>We recommend setting a verification level for a Community Server.</strong>
        </>
      }
      submitText="Save"
      showsErrorAsText
      focusesSubmit
      onSubmit={() => client.guilds.update(guild.id, { verification_level: Number(level) })}
    >
      <RadioGroup
        label="Verification Level"
        hideLabel
        options={isCommunity ? LEVELS.slice(1) : LEVELS}
        value={level}
        onChange={setLevel}
      />
    </FormModal>
  );
};
