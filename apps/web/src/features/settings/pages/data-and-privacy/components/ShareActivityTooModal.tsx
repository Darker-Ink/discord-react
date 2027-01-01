import type { ActivityRestriction } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ConfirmModal, showToast, type ModalRenderProps } from 'discord-mana';
import { AffectedServersCard } from '@/features/settings/components/common/AffectedServersCard';
import { updateServers, type AffectedServers } from '@/features/settings/lib/affectedServers';
import { openSettings } from '@/features/settings/lib/openSettings';
import { client } from '@/shared/lib/client';

interface ShareActivityTooModalProps extends ModalRenderProps {
  affected: AffectedServers;
  restriction: ActivityRestriction;

  /** What the user picked for their profile. */
  name: string;
}

const RESTRICTING = {
  title: t.PROFILE_TO_ACTIVITY_UPSELL_STOP_SHARING_TITLE,
  subtitle: t.PROFILE_TO_ACTIVITY_UPSELL_STOP_SHARING_DESC,
  confirmText: t.PROFILE_TO_ACTIVITY_UPSELL_STOP_SHARING,
  toast: t.ACTIVITY_PRIVACY_UPSELL_SERVERS_SYNCED,
};

const EXPANDING = {
  title: t.PROFILE_TO_ACTIVITY_UPSELL_SHARE_TITLE,
  subtitle: t.PROFILE_TO_ACTIVITY_UPSELL_SHARE_DESC,
  confirmText: t.PROFILE_TO_ACTIVITY_UPSELL_SHARE,
  toast: t.ACTIVITY_PRIVACY_UPSELL_ACTIVITY_TURNED_ON,
};

/** Offers to share activity with the same people as the profile. */
export const ShareActivityTooModal = ({ affected, restriction, name, ...props }: ShareActivityTooModalProps) => {
  const texts = affected.isRestricting ? RESTRICTING : EXPANDING;

  return (
    <ConfirmModal
      {...props}
      title={intl.string(texts.title)}
      subtitle={intl.format(texts.subtitle, { settingName: name })}
      confirmText={intl.string(texts.confirmText)}
      cancelText={intl.string(t.ACTIVITY_PRIVACY_UPSELL_NOT_NOW)}
      variant="primary"
      onConfirm={() => {
        client.settings.set('defaultGuildsActivityRestricted', restriction);
        updateServers(affected);
        showToast({ text: intl.string(texts.toast), variant: 'success' });
      }}
    >
      <AffectedServersCard
        {...affected}
        onClick={() => {
          props.onClose();
          openSettings('activity_privacy_panel');
        }}
      />
    </ConfirmModal>
  );
};
