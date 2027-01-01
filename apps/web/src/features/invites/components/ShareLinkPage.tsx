import { intl, t } from '@discord-react/intl';
import { useState, type ReactNode } from 'react';
import { Checkbox, IconButton, Modal, SettingsIcon, Text, Tooltip, type ModalRenderProps } from 'discord-mana';
import type { ChannelSummary } from '@/shared/lib/channels';
import { DEFAULT_MAX_AGE, NEVER_EXPIRES, type InviteSettings } from '@/features/invites/lib/inviteSettings';
import type { InvitingGuild } from '@/features/invites/lib/inviteText';
import { InviteDestination } from './InviteDestination';
import styles from './ShareLinkPage.module.css';

interface ShareLinkPageProps extends ModalRenderProps {
  guild: InvitingGuild;
  channel?: ChannelSummary;
  title: string;
  text: string;
  linkField: ReactNode;

  /** Left out when the user can't make another link. */
  settings?: InviteSettings;

  onChange: (settings: InviteSettings) => void;
  onEdit: () => void;
}

/** Only the link, for when there's nobody to list. */
export const ShareLinkPage = ({
  guild,
  channel,
  title,
  text,
  linkField,
  settings,
  onChange,
  onEdit,
  ...props
}: ShareLinkPageProps) => {
  const neverExpires = settings?.maxAge === NEVER_EXPIRES;

  // What it goes back to when the box is unchecked.
  const [limitedAge] = useState(settings && !neverExpires ? settings.maxAge : DEFAULT_MAX_AGE);

  return (
    <Modal
      {...props}
      title={title}
      subtitle={<InviteDestination guild={guild} channel={channel} />}
      preview={
        settings && (
          <div className={styles.footer}>
            <Checkbox
              label={intl.string(t.SET_INVITE_LINK_NEVER_EXPIRE)}
              checked={neverExpires}
              onChange={(checked) => onChange({ ...settings, maxAge: checked ? NEVER_EXPIRES : limitedAge })}
            />

            <Tooltip text={intl.string(t.LINK_SETTINGS)}>
              <IconButton
                aria-label={intl.string(t.LINK_SETTINGS)}
                variant="icon-only"
                size="sm"
                icon={SettingsIcon}
                onClick={onEdit}
              />
            </Tooltip>
          </div>
        )
      }
    >
      <Text className={styles.text} variant="body-sm/normal" color="text-subtle">
        {text}
      </Text>

      {linkField}
    </Modal>
  );
};
