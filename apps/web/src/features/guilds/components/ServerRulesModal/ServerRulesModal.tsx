import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import type { ModalRenderProps } from 'discord-mana';
import { UserError, FormModal } from '@/features/modals';
import { readRules, RulesEditor, toRules } from '@/features/guilds/components/RulesEditor';
import { createRulesField, type TermsField } from '@/features/guilds/lib/verificationForm';

interface ServerRulesModalProps extends ModalRenderProps {
  field?: TermsField;
  onSave: (field: TermsField) => unknown;
}

/** The rules that new members agree to. */
export const ServerRulesModal = ({ field, onSave, ...modalProps }: ServerRulesModalProps) => {
  const [rules, setRules] = useState(() => toRules(field?.values));

  const save = () => {
    const texts = readRules(rules);

    if (texts.length === 0) {
      throw new UserError(intl.string(t.MEMBER_VERIFICATION_RULES_REQUIRED_ERROR));
    }

    return onSave(createRulesField(texts));
  };

  return (
    <FormModal
      {...modalProps}
      title={intl.string(t.MEMBER_VERIFICATION_FORM_ITEM_RULES)}
      submitText={intl.string(t.SAVE)}
      showsErrorAsText
      focusesSubmit
      onSubmit={save}
    >
      <RulesEditor rules={rules} onChange={setRules} />
    </FormModal>
  );
};
