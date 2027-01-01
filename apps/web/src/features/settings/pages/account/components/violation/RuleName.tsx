import { Text } from 'discord-mana';
import { capitalize } from '@/features/settings/pages/account/lib/reviews';
import styles from './RuleName.module.css';

interface RuleNameProps {
  name: string;
}

export const RuleName = ({ name }: RuleNameProps) => (
  <div className={styles.rule}>
    <Text variant="body-md/semibold">{capitalize(name)}</Text>
  </div>
);
