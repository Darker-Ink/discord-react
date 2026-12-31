import { useEffect, useState } from 'react';
import { useStore } from 'zustand';
import { rememberTooYoung } from '@/features/auth/lib/ageGate';
import { EMPTY_DATE, formatDate, type DateOfBirth } from '@/features/auth/lib/dateOfBirth';
import { getFormErrors, type FormErrors } from '@/features/auth/lib/formErrors';
import { loadLocationMetadata, locationStore } from '@/features/auth/lib/locationMetadata';
import { getTypedEmail } from '@/features/auth/lib/typedEmail';
import { client } from '@/shared/lib/client';
import { useRequest } from './useRequest';

const ERROR_NAMES = {
  email: ['email'],
  displayName: ['global_name'],
  username: ['username'],
  password: ['password'],
  dateOfBirth: ['date_of_birth'],
};

export type RegistrationField = keyof typeof ERROR_NAMES;

type RegistrationValues = Record<Exclude<RegistrationField, 'dateOfBirth'>, string> & { dateOfBirth: DateOfBirth };

const isMissing = (values: RegistrationValues, field: RegistrationField) => {
  if (field === 'displayName') {
    return false;
  }

  return field === 'dateOfBirth' ? formatDate(values.dateOfBirth) === null : values[field] === '';
};

/** The registration shows Discord's messages without the period at the end. */
const withoutPeriods = (errors: FormErrors<RegistrationField>): FormErrors<RegistrationField> => {
  return Object.fromEntries(Object.entries(errors).map(([field, message]) => [field, message.replace(/\.$/, '')]));
};

/** `onTooYoung` is for an answer that no other birthday may change. */
export const useRegistration = (onTooYoung: () => void) => {
  const { metadata: location } = useStore(locationStore);

  const [values, setValues] = useState<RegistrationValues>(() => ({
    email: getTypedEmail(),
    displayName: '',
    username: '',
    password: '',
    dateOfBirth: EMPTY_DATE,
  }));

  const [errors, setErrors] = useState<FormErrors<RegistrationField>>({});

  // What Discord didn't like about the last try.
  const [rejection, setRejection] = useState<unknown>(null);

  // Null until the user changes it.
  const [consentChoice, setHasConsent] = useState<boolean | null>(null);
  const [emailsChoice, setWantsEmails] = useState<boolean | null>(null);

  const emailOptIn = location?.promotional_email_opt_in;
  const hasConsent = consentChoice ?? location?.consent_required === false;
  const wantsEmails = emailsChoice ?? emailOptIn?.pre_checked ?? false;

  const submission = useRequest(async () => {
    const { dateOfBirth, email, displayName, username, password } = values;

    try {
      await client.auth.register({
        email,
        username,
        globalName: displayName,
        password,
        dateOfBirth: formatDate(dateOfBirth) ?? '',
        consent: hasConsent,
        wantsEmails: emailOptIn?.required ? wantsEmails : undefined,
      });
    } catch (error) {
      const next = withoutPeriods(getFormErrors(error, ERROR_NAMES));

      setErrors(next);
      setRejection(error);

      if (next.dateOfBirth) {
        rememberTooYoung();
        onTooYoung();
      }
    }
  });

  useEffect(loadLocationMetadata, []);

  const getMissingErrors = (checked: RegistrationValues) => {
    const fields = Object.keys(ERROR_NAMES) as RegistrationField[];

    return Object.fromEntries(fields.filter((field) => isMissing(checked, field)).map((field) => [field, 'Required']));
  };

  return {
    location,
    values,
    errors,
    rejection,
    hasConsent,
    wantsEmails,
    setHasConsent,
    setWantsEmails,
    isLoading: submission.isLoading,

    setValue: <Field extends RegistrationField>(field: Field, value: RegistrationValues[Field]) => {
      const next = { ...values, [field]: value };
      const isCleared = field !== 'dateOfBirth' && isMissing(next, field);

      setValues(next);
      setErrors({ ...errors, [field]: isCleared ? 'Required' : undefined });
    },

    submit: () => {
      const missing = getMissingErrors(values);

      setErrors(missing);

      if (Object.keys(missing).length === 0) {
        void submission.run();
      }
    },
  };
};
