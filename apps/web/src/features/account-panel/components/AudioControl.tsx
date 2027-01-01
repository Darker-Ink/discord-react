import clsx from 'clsx';
import { ChevronSmallDownIcon, ChevronSmallUpIcon, Popout, type MenuIconComponent } from 'discord-mana';
import { useRef, type ComponentProps, type ReactNode } from 'react';
import { PanelButton } from '@/shared/components/PanelButton';
import { useToggleIcon } from '@/shared/hooks/useAnimatedIcon';
import type { ToggleAnimation } from '@/shared/lib/iconAnimations';
import styles from './AudioControl.module.css';

type ButtonTooltip = ComponentProps<typeof PanelButton>['tooltip'];

interface AudioControlProps {
  animation: ToggleAnimation;
  isOff: boolean;
  label: string;
  tooltip: ButtonTooltip;

  /** In place of the animated icon, when someone else turned it off. */
  lockedIcon?: MenuIconComponent;

  optionsLabel: string;
  optionsTooltip?: ButtonTooltip;
  onToggle: () => void;
  renderOptions: (props: { onClose: () => void }) => ReactNode;

  /** Over the corner of the icon. */
  children?: ReactNode;
}

/** Turns the microphone or the sound off. The arrow next to it, or a right click, opens its options. */
export const AudioControl = ({
  animation,
  isOff,
  label,
  tooltip,
  lockedIcon: LockedIcon,
  optionsLabel,
  optionsTooltip,
  onToggle,
  renderOptions,
  children,
}: AudioControlProps) => {
  const controlRef = useRef<HTMLDivElement>(null);
  const { icon, hoverProps } = useToggleIcon(animation, !isOff, { className: styles.icon });

  return (
    <Popout
      targetElementRef={controlRef}
      position="top"
      align="left"
      spacing={4}
      animation={Popout.Animation.FADE}
      renderPopout={({ closePopout }) => renderOptions({ onClose: closePopout })}
    >
      {({ onClick: openOptions, ...popoutProps }, { isShown }) => {
        const Chevron = isShown ? ChevronSmallUpIcon : ChevronSmallDownIcon;

        return (
          <div ref={controlRef} className={clsx(styles.control, isOff && styles.off, isShown && styles.open)}>
            <PanelButton
              className={styles.toggle}
              label={label}
              tooltip={tooltip}
              role="switch"
              aria-checked={isOff}
              onClick={onToggle}
              onContextMenu={openOptions}
              {...hoverProps}
            >
              {LockedIcon ? (
                <LockedIcon className={styles.icon} size="custom" width={20} height={20} color="currentColor" />
              ) : (
                icon
              )}

              {children}
            </PanelButton>

            <PanelButton
              {...popoutProps}
              className={styles.options}
              label={optionsLabel}
              tooltip={{ shouldShow: !isShown, ...optionsTooltip }}
              onClick={openOptions}
              onContextMenu={openOptions}
            >
              <Chevron size="xs" color="currentColor" className={styles.icon} />
            </PanelButton>
          </div>
        );
      }}
    </Popout>
  );
};
