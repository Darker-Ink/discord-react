import type { BackupCode } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, ButtonGroup, Checkbox, Clickable, DownloadIcon, RefreshIcon, showToast, Text } from 'discord-mana';
import type { KeyboardEvent } from 'react';
import {
  downloadBackupCodes,
  formatBackupCode,
  makeNewBackupCodes,
  revealBackupCodes,
  useBackupCodes,
} from '@/features/account';
import styles from './BackupCodes.module.css';

interface CodeRowProps {
  code: BackupCode;
}

const CodeRow = ({ code: { code, consumed } }: CodeRowProps) => {
  const text = formatBackupCode(code);

  const copy = () => navigator.clipboard.writeText(text);

  const copyWithToast = async () => {
    await copy();
    showToast({ text: intl.string(t.COPIED_TEXT), variant: 'success' });
  };

  const copyWithKeys = (event: KeyboardEvent) => {
    if (event.key === 'c' && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      event.stopPropagation();
      void copy();
    }
  };

  return (
    <Clickable tag="li" className={styles.code} onKeyDown={copyWithKeys} onClick={() => void copyWithToast()}>
      <Checkbox checked={consumed} displayOnly usageVariant="indicator" />
      <Text variant="body-md/normal">{text}</Text>
    </Clickable>
  );
};

/** Hidden until the password and a key from the user's mail were typed in. */
export const BackupCodes = () => {
  const codes = useBackupCodes();

  if (codes.length === 0) {
    return (
      <Button
        text={intl.string(t.USER_SETTINGS_MFA_BACKUP_CODES_REVEAL)}
        size="sm"
        variant="secondary"
        onClick={revealBackupCodes}
      />
    );
  }

  return (
    <>
      <ul className={styles.codes}>
        {codes.map((code) => (
          <CodeRow key={code.code} code={code} />
        ))}
      </ul>

      <ButtonGroup size="sm">
        <Button
          text={intl.string(t.USER_SETTINGS_MFA_BACKUP_CODES_DOWNLOAD)}
          variant="secondary"
          icon={DownloadIcon}
          onClick={() => downloadBackupCodes(codes)}
        />

        <Button
          text={intl.string(t.USER_SETTINGS_MFA_BACKUP_CODES_REGENERATE)}
          variant="secondary"
          icon={RefreshIcon}
          onClick={() => void makeNewBackupCodes()}
        />
      </ButtonGroup>
    </>
  );
};
