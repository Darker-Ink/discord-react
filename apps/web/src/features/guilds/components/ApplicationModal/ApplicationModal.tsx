import { clsx } from 'clsx';
import { intl, t } from '@discord/i18n';
import { useId, useState } from 'react';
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
import { useGuildGlow } from '@/features/guilds/hooks/useGuildGlow';
import { confirmLosingProgress } from '@/features/guilds/lib/applicationConfirms';
import {
  hasQuestions,
  isAnswered,
  type VerificationField,
  type VerificationForm,
} from '@/features/guilds/lib/verificationForm';
import { UserError, getFieldErrors, useSubmit } from '@/features/modals';
import { client } from '@/shared/lib/client';
import styles from './ApplicationModal.module.css';
import { ContactRequirement, type ContactMethod } from './ContactRequirement';
import { FadingScroller } from './FadingScroller';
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

const isFormOutdated = (error: unknown) => {
  return Object.keys(getFieldErrors(error)).some((field) => /^(version|form_fields)\b/.test(field));
};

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

  const headerId = useId();
  const background = useGuildGlow(guild);

  const { submit, isPending, error } = useSubmit(async () => {
    try {
      await client.joining.submitVerificationForm(guild.id, form, fields);
    } catch (caught) {
      throw isFormOutdated(caught) ? new UserError(intl.string(t.MEMBER_VERIFICATION_VERSION_MISMATCH_ERROR)) : caught;
    }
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
    ? intl.string(t.MEMBER_VERIFICATION_MISSING_ANSWER)
    : intl.string(t.MEMBER_VERIFICATION_MISSING_ANSWER_WITH_TERMS);

  return (
    <BaseModal transitionState={transitionState} onClose={handleClose} size="xxl" aria-labelledby={headerId}>
      <div className={styles.close}>
        <CloseButton onClick={handleClose} />
      </div>

      <AdvancedScrollerThin className={styles.columns}>
        <aside className={styles.sidebar}>
          <div className={styles.glow} style={{ background }} />

          <GuildProfile
            className={styles.profile}
            profile={getGuildProfileRecord(guild)}
            disableCTA
            disableGuildNameClick
          />
        </aside>

        <div className={styles.main}>
          <FadingScroller className={styles.centered}>
            <div className={clsx(styles.content, isApplication && styles.questions)}>
              <Heading id={headerId} className={styles.title} variant="heading-xxl/medium">
                {isApplication
                  ? intl.format(t.MEMBER_VERIFICATION_APPLICATION_REFRESH_TITLE, { guildName: guild.name })
                  : intl.string(t.MEMBER_VERIFICATION_MODAL_TITLE)}
              </Heading>

              <Text variant="body-sm/normal" color="text-default">
                {isApplication
                  ? intl.string(t.MEMBER_VERIFICATION_APPLICATION_REFRESH_SUBTITLE)
                  : intl.string(t.MEMBER_VERIFICATION_MODAL_SUBTITLE)}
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
            </div>
          </FadingScroller>

          <footer className={styles.footer}>
            <Tooltip text={isApplication && !isComplete ? missingText : null} asContainer tag="div">
              <div className={styles.submit}>
                <Button
                  variant="active"
                  text={intl.string(t.SUBMIT)}
                  disabled={isPreview || !isComplete || contact !== undefined}
                  loading={isPending}
                  onClick={() => void submit()}
                />
              </div>
            </Tooltip>

            <div className={styles.note}>
              {error && (
                <Text role="alert" variant="body-xs/normal" color="text-feedback-critical">
                  {error}
                </Text>
              )}

              {!error && isApplication && (
                <>
                  <Text variant="body-xs/normal" color="text-default">
                    {intl.string(t.MEMBER_VERIFICATION_WARNING)}
                  </Text>

                  <Text variant="body-xs/normal" color="text-default">
                    {intl.string(t.GUILD_APPLICATION_GDM_CONSENT)}
                  </Text>
                </>
              )}
            </div>
          </footer>
        </div>
      </AdvancedScrollerThin>
    </BaseModal>
  );
};
