import { intl, t } from '@discord-react/intl';

const UNIT = 1000;

/** A short size without decimals, except for gigabytes: `3 KB`, `12 MB` or `1.5 GB`. */
export const formatRoundedSize = (bytes: number) => {
  const kilobytes = bytes / UNIT;

  if (kilobytes < UNIT) {
    return intl.formatToPlainString(t.FILE_SIZE_KB, { size: Math.ceil(kilobytes) });
  }

  const megabytes = Math.ceil(kilobytes / UNIT);

  return megabytes < UNIT
    ? intl.formatToPlainString(t.FILE_SIZE_MB, { size: megabytes })
    : intl.formatToPlainString(t.FILE_SIZE_GB, { size: Math.round((megabytes / UNIT) * 10) / 10 });
};
