import { t } from '@discord/i18n';
import dark1 from '@/features/channels/assets/follow/followed-dark-1.svg';
import dark2 from '@/features/channels/assets/follow/followed-dark-2.svg';
import dark3 from '@/features/channels/assets/follow/followed-dark-3.svg';
import light1 from '@/features/channels/assets/follow/followed-light-1.svg';
import light2 from '@/features/channels/assets/follow/followed-light-2.svg';
import light3 from '@/features/channels/assets/follow/followed-light-3.svg';

const IMAGES = [
  { dark: dark1, light: light1 },
  { dark: dark2, light: light2 },
  { dark: dark3, light: light3 },
];

const TITLES = [
  t.FOLLOW_SUCCESS_MODAL_HEADER_01,
  t.FOLLOW_SUCCESS_MODAL_HEADER_02,
  t.FOLLOW_SUCCESS_MODAL_HEADER_03,
  t.FOLLOW_SUCCESS_MODAL_HEADER_04,
  t.FOLLOW_SUCCESS_MODAL_HEADER_05,
  t.FOLLOW_SUCCESS_MODAL_HEADER_06,
  t.FOLLOW_SUCCESS_MODAL_HEADER_07,
  t.FOLLOW_SUCCESS_MODAL_HEADER_08,
  t.FOLLOW_SUCCESS_MODAL_HEADER_09,
  t.FOLLOW_SUCCESS_MODAL_HEADER_10,
];

const pickRandom = <Item>(items: Item[]) => items[Math.floor(Math.random() * items.length)];

/** One of the pictures and titles at random, like Discord does. */
export const pickFollowed = () => ({ image: pickRandom(IMAGES), title: pickRandom(TITLES) });
