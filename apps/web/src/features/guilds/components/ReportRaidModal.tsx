import { intl, t, type PlainMessage } from '@discord-react/intl';
import { useState } from 'react';
import { AccessibilityAnnouncer, CheckboxGroup, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import { client } from '@/shared/lib/client';
import { helpArticle } from '@/shared/lib/helpArticle';

/** Discord only uses the answers for its statistics, so they aren't sent. */
const CHOICES: { label: PlainMessage; value: string }[] = [
  { label: t.GUILD_REPORT_RAID_MODAL_CHOICE_MESSAGE_SPAM, value: 'MESSAGE_SPAM' },
  { label: t.GUILD_REPORT_RAID_MODAL_CHOICE_DM_SPAM, value: 'DM_SPAM' },
  { label: t.GUILD_REPORT_RAID_MODAL_CHOICE_MENTION_SPAM, value: 'MENTION_SPAM' },
  { label: t.GUILD_REPORT_RAID_MODAL_CHOICE_SUSPICIOUS_USERS, value: 'SUSPICIOUS_USERS' },
  { label: t.GUILD_REPORT_RAID_MODAL_CHOICE_SETTINGS_SPAM, value: 'SETTINGS_SPAM' },
];

interface ReportRaidModalProps extends ModalRenderProps {
  guildId: string;
}

/** Only works in servers that have a channel for safety alerts. */
export const ReportRaidModal = ({ guildId, ...modalProps }: ReportRaidModalProps) => {
  const [selected, setSelected] = useState<string[]>([]);
  const title = intl.string(t.GUILD_REPORT_RAID_MODAL_TITLE);

  const report = async () => {
    await client.incidents.reportRaid(guildId);
    AccessibilityAnnouncer.announce(intl.string(t.A11Y_ANNOUNCEMENT_RAID_REPORT_SUBMITTED));
  };

  return (
    <FormModal
      {...modalProps}
      title={title}
      subtitle={intl.format(t.GUILD_REPORT_RAID_MODAL_DESCRIPTION_CLICKABLE, {
        onClick: () => window.open(helpArticle('10989121220631'), '_blank', 'noreferrer'),
      })}
      submitText={intl.string(t.SUBMIT)}
      onSubmit={report}
    >
      <CheckboxGroup
        aria-label={title}
        options={CHOICES.map(({ label, value }) => ({ label: intl.string(label), value }))}
        selectedValues={selected}
        onChange={setSelected}
      />
    </FormModal>
  );
};
