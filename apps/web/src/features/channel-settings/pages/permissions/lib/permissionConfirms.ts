import { HelpArticle, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { defineConfirm } from '@/features/modals';
import { client } from '@/shared/lib/client';
import { helpArticle } from '@/shared/lib/helpArticle';

interface RemovedOverwrite {
  channel: Channel;
  id: string;
  name: string;

  /** Replaces the request, for when only some of it goes. */
  onRemove?: () => Promise<unknown>;
}

export const removeOverwrite = defineConfirm(({ channel, id, name, onRemove }: RemovedOverwrite) => ({
  title: intl.string(t.SETTINGS_PERMISSIONS_DELETE_TITLE),
  subtitle: intl.format(t.SETTINGS_PERMISSIONS_DELETE_BODY, { name }),
  confirmText: intl.string(t.OKAY),
  variant: 'primary',
  onConfirm: onRemove ?? (() => client.channels.deleteOverwrite(channel.id, id)),
}));

/** The user would take the permission from themselves. */
export const deniesOwnPermission = defineConfirm(({ name }: { name: string }) => ({
  title: intl.string(t.SELF_DENY_PERMISSION_TITLE),
  subtitle: intl.format(t.SELF_DENY_PERMISSION_BODY, { name }),
  confirmText: intl.string(t.OKAY),
  cancelText: intl.string(t.HELP_DESK),
  variant: 'primary',
  onConfirm: () => {},
  onCancel: () => window.open(helpArticle(HelpArticle.Permissions), '_blank', 'noopener'),
}));
