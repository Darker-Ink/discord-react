import { intl, t } from '@discord-react/intl';
import { formatRoundedSize } from '@/shared/lib/formatRoundedSize';

export const getExtension = (fileName: string) => fileName.split('.').at(-1) ?? '';

export const describeBytesLeft = (bytes: number) => {
  return intl.formatToPlainString(t.PREVIEW_BYTES_LEFT, { formattedBytes: formatRoundedSize(bytes) });
};
