import type { KeyboardEvent } from 'react';

const DIGITS = '#0000';
const COMPLETE = /^(.+?#\d{4})$/;
const EDITING_KEYS = ['Backspace', 'ArrowLeft', 'ArrowRight'];

/** The zeros that are still missing behind an old kind of name, like "00" for "june#12". Null for the others. */
export const getMissingDigits = (username: string) => {
  const [, digits] = username.split('#');

  return digits === undefined ? null : DIGITS.slice(digits.length + 1) || null;
};

/** Only four digits can be behind the #. */
export const blockExtraCharacters = (event: KeyboardEvent<HTMLInputElement>) => {
  const { value, selectionStart } = event.currentTarget;
  const hash = value.indexOf('#');

  if (event.key === 'Enter' || hash < 0 || selectionStart === null || selectionStart <= hash) {
    return;
  }

  const isEditing = EDITING_KEYS.includes(event.key);
  const isDigit = /^\d$/.test(event.key);

  if (!isEditing && (COMPLETE.test(value) || !isDigit)) {
    event.preventDefault();
  }
};
