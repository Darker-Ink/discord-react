import { rgbaToDataURL, thumbHashToRGBA } from 'discord-mana';

/** Discord's blurred pictures for cameras, which stay off until they're shared. As thumbhashes. */
const PICTURES = [
  'GQgGHISKZ5aYqYeYhX9isDUHGw',
  'bAgKFITWhoVvmHVRuokCdjVQaA',
  'XAgGDIJ/ipadd3iCiYUcWpCZBA',
  'HRkGDIT5aXRneomGdlvUawB7qA',
  'I9gNDISmlqqPmHiKd3isTp/5lg',
  'XxgGBIIwT2ZGpneUeZev6fWLXQ',
  'KzsKNIZDeYmfd3ihe1bXfr8Jxg',
  'J9cRDIJ6iHd/d4h4eIUJf5LyRw',
  'DggKFIQwtndKe3hVfXnAWQmddQ',
  'WggKDILeh3ePZpd6l4jln1b5SQ',
  '4PgJJIJVl3eAaod2iJeHj7tE8Q',
];

/** A picture for the camera at this place in the list. */
export const getCameraPicture = (index: number) => {
  const hash = Uint8Array.from(atob(PICTURES[index % PICTURES.length]), (letter) => letter.charCodeAt(0));
  const { w, h, rgba } = thumbHashToRGBA(hash, { detail: 7, pop: 1.25, contrast: 1 });

  return rgbaToDataURL(w, h, rgba);
};
