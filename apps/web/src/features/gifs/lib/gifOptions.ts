import type { GifFormat } from '@discord/core';
import { intl } from '@discord/i18n';

const FORMAT: GifFormat = 'webm';

export const getGifOptions = () => ({ format: FORMAT, locale: intl.currentLocale });
