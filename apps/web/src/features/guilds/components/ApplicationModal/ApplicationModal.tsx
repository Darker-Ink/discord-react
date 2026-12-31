import { useState } from 'react';
import {
  AdvancedScrollerThin,
  BaseModal,
  Button,
  CloseButton,
  GuildProfile,
  Heading,
  Text,
  Tooltip,
  getGuildProfileRecord,
  type APIGuildProfile,
  type ModalRenderProps,
} from 'discord-mana';
import { submitVerificationForm } from '@/features/guilds/lib/actions';
import { confirmLosingProgress } from '@/features/guilds/lib/applicationConfirms';
import {
  hasQuestions,
  isAnswered,
  type VerificationField,
  type VerificationForm,
} from '@/features/guilds/lib/verificationForm';
import { useSubmit } from '@/features/modals';
import styles from './ApplicationModal.module.css';
import { ContactRequirement, type ContactMethod } from './ContactRequirement';
import { FormField } from './FormField';

interface ApplicationModalProps extends ModalRenderProps {
  guild: APIGuildProfile;
  form: VerificationForm;

  /** What the server's verification level still needs from the user. Servers that ask questions don't check it. */
  missingContact?: ContactMethod;

  onVerifyPhone?: () => void;

  /** Shows the form the way members see it, for the people who edit it. */
  isPreview?: boolean;
}

/** Agreeing to a server's rules, or applying to join it. */
export const ApplicationModal = ({
  guild,
  form,
  missingContact,
  onVerifyPhone,
  isPreview = false,
  transitionState,
  onClose,
}: ApplicationModalProps) => {
  const [fields, setFields] = useState(form.form_fields);

  const { submit, isPending, error } = useSubmit(() => {
    return submitVerificationForm(guild.id, { ...form, form_fields: fields });
  }, onClose);

  const isApplication = hasQuestions(form);
  const contact = isApplication ? undefined : missingContact;
  const isComplete = fields.every(isAnswered);
  const agreesToRules = fields.every((field) => field.field_type !== 'TERMS' || isAnswered(field));
  const hasAnswers = fields.some(({ field_type, response }) => field_type !== 'TERMS' && response !== undefined);

  const updateField = (index: number, field: VerificationField) => setFields(fields.with(index, field));

  const handleClose = () => {
    if (hasAnswers) {
      void confirmLosingProgress.open({ onConfirm: onClose });
    } else {
      onClose();
    }
  };

  const missingText = agreesToRules
    ? 'All required fields must be filled.'
    : 'All required fields must be filled, including agreeing to the rules.';

  return (
    <BaseModal transitionState={transitionState} onClose={handleClose} size="xxl" aria-label="Apply to join">
      <div className={styles.close}>
        <CloseButton onClick={handleClose} />
      </div>

      <div className={styles.columns}>
        <aside className={styles.sidebar}>
          <GuildProfile
            className={styles.profile}
            profile={getGuildProfileRecord(guild)}
            disableCTA
            disableGuildNameClick
          />
        </aside>

        <div className={styles.main}>
          <AdvancedScrollerThin className={styles.scroller}>
            <Heading variant="heading-xxl/medium">
              {isApplication ? (
                <>
                  Answer a few questions to join <strong>{guild.name}</strong>
                </>
              ) : (
                'Before you can talk here...'
              )}
            </Heading>

            <Text variant="body-sm/normal" color="text-default">
              {isApplication
                ? 'The server admin will get back to you shortly after you submit.'
                : 'You’ll need to complete the required steps below.'}
            </Text>

            {contact && <ContactRequirement method={contact} isPreview={isPreview} onVerifyPhone={onVerifyPhone} />}

            {fields.map((field, index) => (
              <FormField
                key={index}
                field={field}
                autoFocus={index === 0}
                onChange={(next) => updateField(index, next)}
              />
            ))}
          </AdvancedScrollerThin>

          <footer className={styles.footer}>
            <div className={styles.note}>
              {error && (
                <Text role="alert" variant="body-xs/normal" color="text-feedback-critical">
                  {error}
                </Text>
              )}

              {!error && isApplication && (
                <>
                  <Text variant="body-xs/normal" color="text-default">
                    Make sure you have not entered your password or any other sensitive information.
                  </Text>

                  <Text variant="body-xs/normal" color="text-default">
                    By applying, you give the server admins permission to message you regarding your application.
                  </Text>
                </>
              )}
            </div>

            <Tooltip text={isApplication && !isComplete ? missingText : null} asContainer tag="div">
              <Button
                variant="active"
                text="Submit"
                disabled={isPreview || !isComplete || contact !== undefined}
                loading={isPending}
                onClick={() => void submit()}
              />
            </Tooltip>
          </footer>
        </div>
      </div>
    </BaseModal>
  );
};
