import { DiscordURL } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Text, type TextVariant } from 'discord-mana';
import { openFromModal } from '@/features/linked-roles/lib/openFromModal';

interface UsageNoticeProps {
  variant: TextVariant;
  className?: string;
  onLeave: () => void;
}

/** What the server does with the accounts, and where they can be taken away again. */
export const UsageNotice = ({ variant, className, onLeave }: UsageNoticeProps) => (
  <Text variant={variant} color="text-default" className={className}>
    {intl.format(t.CONNECTIONS_CONNECT_ACCOUNTS_MODAL_USAGE_SETTINGS, {
      privacyPolicyUrl: DiscordURL.Privacy,
      onAuthorizedApplicationsClick: () => openFromModal('authorized_apps_category', onLeave),
      onConnectionsClick: () => openFromModal('connections_category', onLeave),
    })}
  </Text>
);
