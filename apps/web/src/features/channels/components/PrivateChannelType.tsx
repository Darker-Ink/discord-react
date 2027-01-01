import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import { createTypeOptions, type CreatableChannelType } from '@/features/channels/lib/channelTypes';
import { CardRadioGroup } from '@/shared/components/CardRadioGroup';
import styles from './PrivateChannelType.module.css';

interface PrivateChannelTypeProps {
  types: CreatableChannelType[];
  value: CreatableChannelType;
  onChange: (type: CreatableChannelType) => void;
}

export const PrivateChannelType = ({ types, value, onChange }: PrivateChannelTypeProps) => (
  <CardRadioGroup
    label={intl.string(t.CHANNEL_TYPE)}
    value={value}
    onChange={onChange}
    options={createTypeOptions(types).map(({ value: type, name, desc, leadingIcon: Icon }) => ({
      value: type,

      content: (
        <div className={styles.option}>
          {Icon && <Icon className={styles.icon} color="currentColor" />}

          <div>
            <Text variant="body-md/normal" color="text-strong">
              {name}
            </Text>

            <Text variant="body-xs/normal">{desc}</Text>
          </div>
        </div>
      ),
    }))}
  />
);
