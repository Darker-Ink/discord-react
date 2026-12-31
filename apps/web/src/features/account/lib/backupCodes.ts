import type { BackupCode } from './mfa';

const FILE_NAME = 'discord_backup_codes.txt';
const LINE_BREAK = '\r\n';

export const formatBackupCode = (code: string) => `${code.slice(0, 4)}-${code.slice(4)}`;

const createFile = (codes: BackupCode[], email?: string | null) => {
  const lines = codes.map(({ code, consumed }) => `* ${formatBackupCode(code)}${consumed ? ' (used)' : ''}`);
  const title = `These are your Discord backup codes for account ${email ?? ''}. Keep them safe!`;

  return new Blob([[title, '', ...lines].join(LINE_BREAK)], { type: 'text/plain' });
};

export const downloadBackupCodes = (codes: BackupCode[], email?: string | null) => {
  const url = URL.createObjectURL(createFile(codes, email));
  const link = document.createElement('a');

  link.href = url;
  link.download = FILE_NAME;
  link.click();

  URL.revokeObjectURL(url);
};
