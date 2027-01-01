import { intl, t } from '@discord-react/intl';
import { useState } from 'react';
import type { APIGuild } from 'discord-api-types/v10';
import { Modal, Stack, Switch, Text, type ModalRenderProps } from 'discord-mana';
import { ExternalLink, HelpLink } from '@/shared/components/ExternalLink';

const POLICIES_URL = 'https://discord.com/safety/360043709612-our-policies';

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
      actions={[{ text: 'Done', variant: 'primary', onClick: modalProps.onClose }]}
    >
      <Stack gap={16}>
        <Switch
          {...createToggle('directMessages')}
          label="Direct Messages"
          description="Allow DMs from other members in this server"
        />

        <Switch
          {...createToggle('messageRequests')}
          checked={current.directMessages && current.messageRequests}
          disabled={!current.directMessages}
          label="Message requests"
          description={
            <>
              Filter messages from server members you may not know.{' '}
              <HelpLink article="7924992471191">Learn more</HelpLink>
            </>
          }
        />

        <Switch
          {...createToggle('shareActivity')}
          label="Share my activity"
          description="Share activity information from games and connected apps I use, including when and how I engage."
        />

        <Switch
          {...createToggle('activityJoining')}
          label="Activity joining"
          description={
            <>
              Allow users to join your activity in this server. <HelpLink article="7931156448919">Learn more</HelpLink>
            </>
          }
        />

        <Text variant="body-sm/normal" color="text-default">
          Learn about enhanced safety measures in Community Servers{' '}
          <ExternalLink href={POLICIES_URL}>here</ExternalLink>.
        </Text>
      </Stack>
    </Modal>
  );
};
