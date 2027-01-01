import type { SecurityKey } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { IconButton, Menu, MenuItem, MoreHorizontalIcon, Text } from 'discord-mana';
import { accountModals, deleteSecurityKey } from '@/features/account';
import { formatLastUsed } from '@/features/settings/pages/account/lib/formatLastUsed';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import styles from './SecurityKeyRow.module.css';

interface SecurityKeyRowProps {
  securityKey: SecurityKey;
}

export const SecurityKeyRow = ({ securityKey }: SecurityKeyRowProps) => {
  const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => (
    <Menu
      navId="security-key"
      aria-label={intl.string(t.TWO_FA_WEBAUTHN_CREDENTIAL_OPTIONS)}
      onClose={onClose}
      onSelect={onClose}
    >
      <MenuItem
        id="rename"
        label={intl.string(t.EDIT)}
        action={() => void accountModals.renameSecurityKey.open({ securityKey })}
      />

      <MenuItem
        id="delete"
        label={intl.string(t.TWO_FA_WEBAUTHN_DELETE_CREDENTIAL)}
        color="danger"
        action={() => void deleteSecurityKey(securityKey)}
      />
    </Menu>
  ));

  return (
    <li className={styles.key}>
      <div>
        <Text variant="body-md/normal">{securityKey.name}</Text>

        {securityKey.last_used && (
          <Text variant="body-sm/normal" color="text-muted">
            {intl.format(t.TWO_FA_WEBAUTHN_CREDENTIAL_NAME_WITH_USED, {
              lastUsed: formatLastUsed(securityKey.last_used),
            })}
          </Text>
        )}
      </div>

      <IconButton
        icon={MoreHorizontalIcon}
        variant="icon-only"
        size="sm"
        aria-label={intl.string(t.TWO_FA_WEBAUTHN_CREDENTIAL_OPTIONS)}
        onClick={openContextMenu}
      />

      {contextMenu}
    </li>
  );
};
