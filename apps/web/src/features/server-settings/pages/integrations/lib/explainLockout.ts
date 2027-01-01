import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ApplicationCommandPermissionType } from 'discord-api-types/v10';
import { defineConfirm } from '@/features/modals';
import { helpArticle } from '@/shared/lib/helpArticle';
import { ARTICLES } from './articles';
import type { Override } from './overrides';

const getText = (guild: Guild, { id, type }: Override, isRemoved: boolean) => {
  if (isRemoved && type === ApplicationCommandPermissionType.User) {
    return intl.format(t.INTEGRATIONS_APPLICATION_PERMISSIONS_SELF_DENY_MODAL_MESSAGE_REMOVE_SELF, {});
  }

  const name = guild.roles[id]?.name ?? '';

  return intl.format(
    isRemoved
      ? t.INTEGRATIONS_APPLICATION_PERMISSIONS_SELF_DENY_MODAL_MESSAGE_REMOVE_ROLE
      : t.INTEGRATIONS_APPLICATION_PERMISSIONS_SELF_DENY_MODAL_MESSAGE_DENY_ROLE,
    { name },
  );
};

const lockout = defineConfirm(({ guild, override, isRemoved }: LockoutProps) => ({
  title: intl.string(t.SELF_DENY_PERMISSION_TITLE),
  subtitle: getText(guild, override, isRemoved),
  confirmText: intl.string(t.OKAY),
  cancelText: intl.string(t.HELP_DESK),
  variant: 'primary',
  onCancel: () => void window.open(helpArticle(ARTICLES.permissionsLockout)),
}));

interface LockoutProps {
  guild: Guild;
  override: Override;
  isRemoved: boolean;
}

/** Says why a change that would take away the user's own access doesn't happen. */
export const explainLockout = (guild: Guild, override: Override, isRemoved: boolean) => {
  void lockout.open({ guild, override, isRemoved });
};
