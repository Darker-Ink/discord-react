import { Checkbox, CircleErrorIcon, CircleXIcon, Heading, Text, tokens } from 'discord-mana';
import type { Requirement } from '@/features/server-settings/pages/access/hooks/useRequirements';
import styles from './RequirementItem.module.css';

const ICON = { size: 'custom', width: 20, height: 20 } as const;

const ICONS = {
  met: <Checkbox checked displayOnly usageVariant="indicator" aria-hidden />,
  pending: <CircleErrorIcon {...ICON} color={tokens.unsafe_rawColors.YELLOW_300.css} />,
  failed: <CircleXIcon {...ICON} color={tokens.unsafe_rawColors.RED_400.css} />,
};

export const RequirementItem = ({ state, title, description }: Requirement) => (
  <div className={styles.item}>
    <div className={styles.icon}>{ICONS[state]}</div>

    <div className={styles.text}>
      <Heading variant="heading-sm/semibold">{title}</Heading>

      <Text variant="body-sm/normal" color="text-muted">
        {description}
      </Text>
    </div>
  </div>
);
