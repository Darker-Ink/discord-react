import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { MoreHorizontalIcon } from 'discord-mana';
import { MoreMenu } from './MoreMenu';
import { TrayButton } from './TrayButton';

/** Opens the rest of what can be changed about a call. */
export const CallMoreButton = ({ channel }: { channel: Channel }) => (
  <TrayButton
    label={intl.string(t.MORE_OPTIONS)}
    icon={<MoreHorizontalIcon size="custom" color="currentColor" />}
    menu={{ align: 'right', render: (props) => <MoreMenu {...props} channel={channel} /> }}
  />
);
