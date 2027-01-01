import type { MediaI18n } from '../MediaContext';

/**
 * The client's rounded file sizes ("1 MB", "1.5 GB"), from kilobytes. Limits count in steps of 1024, the media viewer's
 * details in steps of 1000.
 */
export const formatRoundedFileSize = (kilobytes: number, i18n: MediaI18n, step: 1000 | 1024 = 1000) => {
  const megabytes = Math.ceil(kilobytes / step);
  return megabytes < step ? i18n.FILE_SIZE_MB(megabytes) : i18n.FILE_SIZE_GB(Math.round((10 * megabytes) / step) / 10);
};
