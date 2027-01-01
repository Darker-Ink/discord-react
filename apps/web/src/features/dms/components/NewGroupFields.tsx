import { MaxLength } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Text, TextInput } from 'discord-mana';
import { getDefaultGroupName } from '@/features/dms/lib/groups';
import type { NewGroupDetails } from '@/features/dms/lib/startConversation';
import type { Person } from '@/shared/lib/names';
import { GroupIconEditor } from './GroupIconEditor';
import styles from './NewGroupFields.module.css';

interface NewGroupFieldsProps {
  people: Person[];
  details: NewGroupDetails;
  onChange: (details: NewGroupDetails) => void;
}

/** An icon and a name for a group before it's made. */
export const NewGroupFields = ({ people, details, onChange }: NewGroupFieldsProps) => (
  <div className={styles.fields}>
    <div className={styles.icon}>
      <GroupIconEditor size="sm" image={details.icon} onChange={(icon) => onChange({ ...details, icon })} />
    </div>

    <Text className={styles.label} variant="body-sm/medium" color="text-muted">
      {intl.string(t.GDM_NAME_INPUT_LABEL)}
    </Text>

    <TextInput
      name="create-gdm-channel-name"
      aria-label={intl.string(t.GDM_NAME_INPUT_LABEL)}
      placeholder={getDefaultGroupName(people)}
      maxLength={MaxLength.ChannelName}
      value={details.name}
      onChange={(name) => onChange({ ...details, name })}
    />
  </div>
);
