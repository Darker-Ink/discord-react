import { APIError, isUnsolvedCaptcha } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { useEffect, useRef, useState } from 'react';
import { useStore } from 'zustand';
import { getFieldErrors, useFormSubmit, UserError, type FieldErrors } from '@/features/modals';
import { rememberTooYoung } from '@/features/auth/lib/ageGate';
import { EMPTY_DATE, formatDate, type DateOfBirth } from '@/features/auth/lib/dateOfBirth';
import { loadLocationMetadata, locationStore } from '@/features/auth/lib/locationMetadata';
import { getTypedEmail } from '@/features/auth/lib/typedEmail';
import { client } from '@/shared/lib/client';
import { STATUS_URL } from '@/shared/lib/statusPage';

/** By the names that Discord gives them. */
interface RegistrationValues {
  email: string;
  global_name: string;
  username: string;
  password: string;
  date_of_birth: DateOfBirth;
}

const TEXT_FIELDS = ['email', 'username', 'password'] as const;

const isMissing = (values: RegistrationValues, field: string) => {
  return field === 'date_of_birth'
    ? formatDate(values.date_of_birth) === null
    : TEXT_FIELDS.some((name) => name === field && values[name] === '');
};

/** The registration shows Discord's messages without the period at the end. */
const withoutPeriods = (errors: FieldErrors): FieldErrors => {
  return Object.fromEntries(Object.entries(errors).map(([field, message]) => [field, message?.replace(/\.$/, '')]));
};

/** True for a while after Discord said that it was too much. */
const useCooldown = () => {
  const [isCoolingDown, setIsCoolingDown] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const start = (seconds: number) => {
    clearTimeout(timer.current);
    setIsCoolingDown(true);
    timer.current = setTimeout(() => setIsCoolingDown(false), seconds * 1000);
  };

  return { isCoolingDown, start };
};

/** `onTooYoung` is for an answer that no other birthday may change. */
export const useRegistration = (onTooYoung: () => void) => {
  const { metadata: location } = useStore(locationStore);

  const [values, setValues] = useState<RegistrationValues>(() => ({
    email: getTypedEmail(),
    global_name: '',
    username: '',
    password: '',
    date_of_birth: EMPTY_DATE,
  }));

  // Found here. What Discord finds stays until the next try.
  const [missing, setMissing] = useState<FieldErrors>({});

  // Null until the user changes it.
  const [consentChoice, setHasConsent] = useState<boolean | null>(null);
  const [emailsChoice, setWantsEmails] = useState<boolean | null>(null);

  const emailOptIn = location?.promotional_email_opt_in;
  const hasConsent = consentChoice ?? location?.consent_required === false;
  const wantsEmails = emailsChoice ?? emailOptIn?.pre_checked ?? false;
  const cooldown = useCooldown();

  const { submit, isPending, error, fieldErrors } = useFormSubmit(async () => {
    try {
      await client.auth.register({
        email: values.email,
        username: values.username,
        globalName: values.global_name,
        password: values.password,
        dateOfBirth: formatDate(values.date_of_birth) ?? '',
        consent: hasConsent,
        wantsEmails: emailOptIn?.required ? wantsEmails : undefined,
      });
    } catch (reason) {
      if (isUnsolvedCaptcha(reason)) {
        return;
      }

      if (!(reason instanceof APIError)) {
        throw new UserError(intl.formatToPlainString(t.FORM_ERROR_GENERIC, { statusPageURL: STATUS_URL }));
      }

      if (typeof reason.body.retry_after === 'number') {
        cooldown.start(reason.body.retry_after);
      }

      if (getFieldErrors(reason).date_of_birth) {
        rememberTooYoung();
        onTooYoung();
      }

      throw reason;
    }
  });

  useEffect(loadLocationMetadata, []);

  return {
    location,
    values,
    error,

    /** Only from Discord. */
    rejectedFields: fieldErrors,

    fieldErrors: { ...withoutPeriods(fieldErrors), ...missing },
    hasConsent,
    wantsEmails,
    setHasConsent,
    setWantsEmails,
    isPending,
    isCoolingDown: cooldown.isCoolingDown,

    setValue: <Field extends keyof RegistrationValues>(field: Field, value: RegistrationValues[Field]) => {
      const next = { ...values, [field]: value };
      const { [field as string]: _previous, ...others } = missing;

      setValues(next);

      setMissing(
        isMissing(next, field) && field !== 'date_of_birth' ? { ...others, [field]: intl.string(t.REQUIRED) } : others,
      );
    },

    submit: () => {
      const fields = [...TEXT_FIELDS, 'date_of_birth'].filter((field) => isMissing(values, field));

      if (fields.length > 0) {
        setMissing(Object.fromEntries(fields.map((field) => [field, intl.string(t.REQUIRED)])));
      } else {
        void submit();
      }
    },
  };
};
