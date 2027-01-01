import clsx from 'clsx';
import { useState } from 'react';
import { animated } from '@react-spring/web';
import { Clickable, RichTooltip, useSpring } from '@discord-mana/components';
import { NitroWheelIcon, SuperReactionIcon } from '@discord-mana/icons';
import { useEmojiPickerI18n } from './emojiPickerI18n';
import styles from './SuperReactionToggle.module.css';

const SPIN = { tension: 750, mass: 2.5, friction: 70 };
const AnimatedIcon = animated(SuperReactionIcon);

interface SuperReactionToggleProps {
  isOn: boolean;
  onToggle: () => void;
}

/** Makes the next reactions super reactions. */
export const SuperReactionToggle = ({ isOn, onToggle }: SuperReactionToggleProps) => {
  const i18n = useEmojiPickerI18n();
  const [wasOn] = useState(isOn);
  const spin = useSpring({ rotate: isOn === wasOn ? 0 : 360, config: SPIN });
  const label = isOn ? i18n.SUPER_REACTIONS_ON : i18n.SUPER_REACTIONS_OFF;

  return (
    <RichTooltip position="top" body={label} asset={<NitroWheelIcon size="md" color="currentColor" />} assetSize={20}>
      <Clickable
        className={clsx(styles.toggle, isOn && styles.on)}
        aria-label={label}
        aria-pressed={isOn}
        onClick={onToggle}
      >
        <AnimatedIcon
          className={styles.icon}
          style={spin}
          size="custom"
          width={20}
          height={20}
          color={isOn ? 'white' : 'currentColor'}
        />
      </Clickable>
    </RichTooltip>
  );
};
