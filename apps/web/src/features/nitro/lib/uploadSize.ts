import { NitroType } from '@discord/core';
import { intl, t } from '@discord/i18n';

const MEGABYTES: Record<number, number> = { [NitroType.Basic]: 50, [NitroType.Nitro]: 500 };

/** "500MB", or "500 MB" with a space. */
export const getUploadSize = (type: number, { hasSpace = false } = {}) => {
  return intl.formatToPlainString(hasSpace ? t.FILE_SIZE_MB : t.FILE_SIZE_MB_NO_SPACE, {
    size: MEGABYTES[type] ?? 0,
  });
};
