import { DiscordURL, HelpArticle } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import type { APIGuild } from 'discord-api-types/v10';
import { Modal, Stack, Switch, Text, type ModalRenderProps } from 'discord-mana';
import { helpArticle } from '@/shared/lib/helpArticle';

/** What's allowed in one server. */
export interface ServerPrivacy {
  directMessages: boolean;
  messageRequests: boolean;
  shareActivity: boolean;
  activityJoining: boolean;
}

interface PrivacySettingsModalProps extends ModalRenderProps {
  guild: Pick<APIGuild, 'name'>;
  privacy: ServerPrivacy;

  /** Called with every change. Discord keeps these in the user's settings. */
  onChange: (privacy: ServerPrivacy) => unknown;
}

export const PrivacySettingsModal = ({ guild, privacy, onChange, ...modalProps }: PrivacySettingsModalProps) => {
  const [current, setCurrent] = useState(privacy);

  const createToggle = (setting: keyof ServerPrivacy) => ({
    checked: current[setting],

    onChange: (checked: boolean) => {
      const next = { ...current, [setting]: checked };

      setCurrent(next);
      onChange(next);
    },
  });

  return (
    <Modal
      {...modalProps}
      size="sm"
      title={`${intl.string(t.PRIVACY_SETTINGS)}—${guild.name}`}
      actions={[{ text: intl.string(t.DONE), variant: 'primary', onClick: modalProps.onClose }]}
    >
      <Stack gap={16}>
        <Switch
          {...createToggle('directMessages')}
          label={intl.string(t.PRIVACY_AND_SAFETY_SOCIAL_PERMISSIONS_DM_SETTING_TITLE)}
          description={intl.string(t.PRIVACY_SETTINGS_DIRECT_MESSAGES_DESC_V2)}
        />

        <Switch
          {...createToggle('messageRequests')}
          checked={current.directMessages && current.messageRequests}
          disabled={!current.directMessages}
          label={intl.string(t.PRIVACY_AND_SAFETY_SOCIAL_PERMISSIONS_MESSAGE_REQUESTS_SETTING_TITLE)}
          description={intl.format(t.PRIVACY_SETTINGS_MESSAGE_REQUESTS_DESC_V2, {
            helpdeskArticle: helpArticle(HelpArticle.ServerPrivacy),
          })}
        />

        <Switch
          {...createToggle('shareActivity')}
          label={intl.string(t.ACTIVITY_SHARING_SHARE_MY_ACTIVITY)}
          description={intl.string(t.ACTIVITY_SHARING_SHARE_INFO_INCLUDING_WHEN_AND_HOW_I_ENGAGE)}
        />

        <Switch
          {...createToggle('activityJoining')}
          label={intl.string(t.USER_SETTINGS_ACTIVITY_JOINING_TITLE)}
          description={intl.format(t.PRIVACY_SETTINGS_ACTIVITY_JOINING_DESC_V2, {
            helpdeskArticle: helpArticle(HelpArticle.RecentActivity),
          })}
        />

        <Text variant="body-sm/normal" color="text-default">
          {intl.format(t.PRIVACY_SETTINGS_COMMUNITY_GUILDS_DISCLAIMER, { policyLink: DiscordURL.Policies })}
        </Text>
      </Stack>
    </Modal>
  );
};
