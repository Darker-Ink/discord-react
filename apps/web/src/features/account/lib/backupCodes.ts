import { intl, t } from '@discord/i18n';
import { saveFile } from '@/shared/lib/saveFile';
import type { BackupCode } from '@discord/core';

const FILE_NAME = 'discord_backup_codes.txt';
const LINE_BREAK = '\r\n';

export const formatBackupCode = (code: string) => `${code.slice(0, 4)}-${code.slice(4)}`;

const formatLine = ({ code, consumed }: BackupCode) => {
  return `* ${formatBackupCode(code)}${consumed ? ` (${intl.string(t.TWO_FA_BACKUP_CODE_USED)})` : ''}`;
};

/** With an email it says above them which account they're for. */
export const downloadBackupCodes = (codes: BackupCode[], email?: string | null) => {
  const title = email ? [intl.formatToPlainString(t.TWO_FA_DISCORD_BACKUP_CODES, { email }), ''] : [];
  const text = [...title, ...codes.map(formatLine)].join(LINE_BREAK);

  saveFile(new Blob([text], { type: 'text/plain' }), FILE_NAME);
};
