import { intl, t } from '@discord/i18n';
import { saveFile } from '@/shared/lib/saveFile';
import type { BackupCode } from '@discord/core';

const FILE_NAME = 'discord_backup_codes.txt';
const LINE_BREAK = '\r\n';

export const formatBackupCode = (code: string) => `${code.slice(0, 4)}-${code.slice(4)}`;

const createFile = (codes: BackupCode[], email?: string | null) => {
  const used = ` (${intl.string(t.TWO_FA_BACKUP_CODE_USED)})`;
  const lines = codes.map(({ code, consumed }) => `* ${formatBackupCode(code)}${consumed ? used : ''}`);
  const title = intl.formatToPlainString(t.TWO_FA_DISCORD_BACKUP_CODES, { email: email ?? '' });

  return new Blob([[title, '', ...lines].join(LINE_BREAK)], { type: 'text/plain' });
};

export const downloadBackupCodes = (codes: BackupCode[], email?: string | null) => {
  saveFile(createFile(codes, email), FILE_NAME);
};
