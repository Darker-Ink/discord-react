import { Text } from 'discord-mana';
import { PERKS } from '@/features/nitro/lib/perks';
import type { Tier } from '@/features/nitro/hooks/usePlanPrice';
import styles from './PerkList.module.css';

/** What comes with one kind of Nitro. */
export const PerkList = ({ tier }: { tier: Tier }) => (
  <div>
    {PERKS[tier].map(({ icon: Icon, getText }) => (
      <div key={getText()} className={styles.perk}>
        <Icon className={styles.icon} size="custom" color="currentColor" />

        <Text variant="body-md/normal" color="text-overlay-light">
          {getText()}
        </Text>
      </div>
    ))}
  </div>
);
