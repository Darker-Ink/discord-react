import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import { GuildVerificationLevel, type APIGuild } from 'discord-api-types/v10';
import { RadioGroup, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import { client } from '@/shared/lib/client';

const createLevels = () => [
  {
    name: intl.string(t.VERIFICATION_LEVEL_NONE),
    value: String(GuildVerificationLevel.None),
    desc: intl.string(t.VERIFICATION_LEVEL_NONE_CRITERIA),
  },
  {
    name: intl.string(t.VERIFICATION_LEVEL_LOW),
    value: String(GuildVerificationLevel.Low),
    desc: intl.string(t.VERIFICATION_LEVEL_LOW_CRITERIA),
  },
  {
    name: intl.string(t.VERIFICATION_LEVEL_MEDIUM),
    value: String(GuildVerificationLevel.Medium),
    desc: intl.formatToPlainString(t.VERIFICATION_LEVEL_MEDIUM_CRITERIA, { min: 5 }),
  },
  {
    name: intl.string(t.VERIFICATION_LEVEL_HIGH),
    value: String(GuildVerificationLevel.High),
    desc: intl.formatToPlainString(t.VERIFICATION_LEVEL_HIGH_CRITERIA, { min: 10 }),
  },
  {
    name: intl.string(t.VERIFICATION_LEVEL_VERY_HIGH),
    value: String(GuildVerificationLevel.VeryHigh),
    desc: intl.string(t.VERIFICATION_LEVEL_VERY_HIGH_CRITERIA),
  },
];

interface VerificationLevelModalProps extends ModalRenderProps {
  guild: Pick<APIGuild, 'id' | 'verification_level'>;

  /** Community servers need at least the low level. */
  isCommunity: boolean;
}

export const VerificationLevelModal = ({ guild, isCommunity, ...modalProps }: VerificationLevelModalProps) => {
  const [level, setLevel] = useState(String(guild.verification_level));
  const levels = createLevels();

  return (
    <FormModal
      {...modalProps}
      title={intl.string(t.FORM_LABEL_VERIFICATION_LEVEL)}
      subtitle={intl.format(t.FORM_HELP_VERIFICATION_LEVEL, {})}
      submitText={intl.string(t.SAVE)}
      onError={modalProps.onClose}
      focusesSubmit
      onSubmit={() => client.guilds.update(guild.id, { verification_level: Number(level) })}
    >
      <RadioGroup
        label={intl.string(t.FORM_LABEL_VERIFICATION_LEVEL)}
        hideLabel
        options={isCommunity ? levels.slice(1) : levels}
        value={level}
        onChange={setLevel}
      />
    </FormModal>
  );
};
