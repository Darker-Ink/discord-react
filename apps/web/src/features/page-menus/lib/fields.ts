import { findWord } from './spelling';

/** A field that isn't rich text. */
export type PlainField = HTMLInputElement | HTMLTextAreaElement;

export const isPlainField = (field: HTMLElement): field is PlainField => {
  return field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement;
};

/** React only hears about a change that goes around it. */
const setValue = (field: PlainField, value: string) => {
  const { prototype } = field instanceof HTMLTextAreaElement ? HTMLTextAreaElement : HTMLInputElement;

  Object.getOwnPropertyDescriptor(prototype, 'value')?.set?.call(field, value);
  field.dispatchEvent(new Event('input', { bubbles: true }));
};

/** Email fields have no selection. */
const select = (field: PlainField, start: number | null, end = start) => {
  if (field.type !== 'email') {
    field.setSelectionRange(start, end);
  }
};

/** Draws the red lines again. */
export const recheck = (field: HTMLElement) => {
  if (!isPlainField(field)) {
    return;
  }

  const { selectionStart, selectionEnd, value } = field;

  field.value = '';
  field.value = value;
  select(field, selectionStart, selectionEnd);
};

const getDistance = (position: number, start: number, end: number) => {
  return Math.max(start - position, position - end, 0);
};

/** Where the word is that's the closest to the cursor. */
const findClosest = (field: PlainField, word: string) => {
  const cursor = field.selectionStart ?? field.value.length;

  const places = [...field.value.matchAll(findWord(word))].map(({ index }) => ({
    start: index,
    end: index + word.length,
    distance: getDistance(cursor, index, index + word.length),
  }));

  return places.toSorted((first, second) => first.distance - second.distance)[0];
};

/** Puts the correction in place of the wrong word, and the cursor behind it. */
export const correctWord = (field: HTMLElement, word: string, correction: string) => {
  const place = isPlainField(field) ? findClosest(field, word) : undefined;

  if (!isPlainField(field) || !place) {
    window.desktop?.text.correct(correction);
    field.focus();

    return;
  }

  setValue(field, field.value.slice(0, place.start) + correction + field.value.slice(place.end));
  field.focus();
  select(field, place.start + correction.length);
};
