import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { Text } from 'discord-mana';
import type { AppDetailData } from '@/features/linked-roles/lib/appDetails';
import styles from './AppDetail.module.css';

export const AppDetail = ({ detail: { name, value } }: { detail: AppDetailData }) => (
  <Text
    variant="footnote/normal"
    color="text-default"
    className={clsx(styles.detail, value === undefined && styles.tag)}
  >
    {value === undefined ? name : intl.format(t.CONNECTIONS_PROFILE_APP_VALUE, { value, name })}
  </Text>
);
