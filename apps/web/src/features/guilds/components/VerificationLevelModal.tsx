import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import type { APIGuild } from 'discord-api-types/v10';
import { RadioGroup, type ModalRenderProps } from 'discord-mana';
import { getVerificationLevels } from '@/features/guilds/lib/verificationLevels';
import { FormModal } from '@/features/modals';
import { client } from '@/shared/lib/client';

interface VerificationLevelModalProps extends ModalRenderProps {
  guild: Pick<APIGuild, 'id' | 'verification_level'>;

  /** Community servers need at least the low level. */
  isCommunity: boolean;
}

export const VerificationLevelModal = ({ guild, isCommunity, ...modalProps }: VerificationLevelModalProps) => {
  const [level, setLevel] = useState(String(guild.verification_level));
  const levels = getVerificationLevels().map((option) => ({ ...option, value: String(option.value) }));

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
