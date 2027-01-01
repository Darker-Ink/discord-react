import { intl, t } from '@discord/i18n';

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

/** One of the titles at random, like Discord does. */
export const getFollowedTitle = () => intl.string(TITLES[Math.floor(Math.random() * TITLES.length)]);
