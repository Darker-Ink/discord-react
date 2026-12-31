import { TextInput } from 'discord-mana';
import { getDefaultGroupName } from '@/features/dms/lib/groups';
import type { Person } from '@/shared/lib/userNames';
import { GroupIconEditor } from './GroupIconEditor';
import styles from './NewGroupFields.module.css';

export interface NewGroupDetails {
  name: string;
  icon: string | null;
}

interface NewGroupFieldsProps {
  people: Person[];
  details: NewGroupDetails;
  onChange: (details: NewGroupDetails) => void;
}

export const NewGroupFields = ({ people, details, onChange }: NewGroupFieldsProps) => (
  <div className={styles.fields}>
    <GroupIconEditor size="sm" image={details.icon} onChange={(icon) => onChange({ ...details, icon })} />

    <TextInput
      label="Group Name (optional)"
      placeholder={getDefaultGroupName(people)}
      maxLength={100}
      value={details.name}
      onChange={(name) => onChange({ ...details, name })}
    />
  </div>
);
